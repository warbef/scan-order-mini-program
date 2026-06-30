// 云对象 zhuohao - 桌号管理
// 小程序码接口文档: https://developers.weixin.qq.com/miniprogram/dev/server/API/qrcode-link/qr-code/api_getunlimitedqrcode.html

const db = uniCloud.database()
const dbCmd = db.command
const collection = db.collection('zhuohao2')

// 微信小程序配置（请在 uniCloud 控制台配置环境变量或直接修改此处）
const WX_APPID = 'wx18be218d5a57ae52' // 小程序 AppID
const WX_SECRET = '0e6301ced0347b5ed2e61f615c190710' // 小程序 AppSecret

// 缓存 access_token
let accessTokenCache = {
	token: '',
	expiresAt: 0
}

/**
 * 获取微信 access_token
 */
async function getAccessToken() {
	const now = Date.now()
	if (accessTokenCache.token && accessTokenCache.expiresAt > now) {
		return accessTokenCache.token
	}

	const res = await uniCloud.httpclient.request(
		`https://api.weixin.qq.com/cgi-bin/token?grant_type=client_credential&appid=${WX_APPID}&secret=${WX_SECRET}`,
		{ method: 'GET', dataType: 'json' }
	)

	if (res.data.errcode) {
		throw new Error(`获取 access_token 失败: ${res.data.errmsg}`)
	}

	accessTokenCache = {
		token: res.data.access_token,
		expiresAt: now + (res.data.expires_in - 300) * 1000 // 提前5分钟过期
	}

	return accessTokenCache.token
}

/**
 * 调用微信接口生成小程序码，返回图片 Buffer
 */
async function createWxQRCode(scene, page = 'pages/home/home') {
	const accessToken = await getAccessToken()

	const res = await uniCloud.httpclient.request(
		`https://api.weixin.qq.com/wxa/getwxacodeunlimit?access_token=${accessToken}`,
		{
			method: 'POST',
			data: {
				scene: scene,
				page: page,
				check_path: false,
				env_version: 'release',
				width: 430
			},
			dataType: 'buffer',
			contentType: 'json'
		}
	)

	// 如果返回的是 JSON 错误信息而非图片 buffer
	if (res.headers['content-type'] && res.headers['content-type'].includes('application/json')) {
		const errData = JSON.parse(res.data.toString())
		throw new Error(`生成小程序码失败: ${errData.errmsg}`)
	}

	return res.data
}

module.exports = {
	_before: function () {},

	/**
	 * 生成桌号小程序码并保存到数据库
	 * @param {string} tableNo 桌号
	 * @returns {object} 包含桌号信息
	 */
	async generateQRCode(tableNo) {
		if (!tableNo) {
			return { errCode: 'PARAM_IS_NULL', errMsg: '桌号不能为空' }
		}

		// 检查桌号是否已存在
		const existRes = await collection.where({ table_no: tableNo }).get()
		if (existRes.data && existRes.data.length > 0) {
			return { errCode: 'TABLE_EXISTS', errMsg: `桌号 ${tableNo} 已存在` }
		}

		// scene 参数格式: tableNo=桌号，例如 "tableNo=A01"
		const scene = `tableNo=${tableNo}`

		// 生成小程序码
		const qrcodeBuffer = await createWxQRCode(scene)

		// 上传到 uniCloud 云存储
		const uploadRes = await uniCloud.uploadFile({
			cloudPath: `qrcode/table_${tableNo}_${Date.now()}.png`,
			fileContent: qrcodeBuffer
		})

		if (!uploadRes.fileID) {
			throw new Error('上传小程序码到云存储失败')
		}

		// 获取临时访问 URL
		const urlRes = await uniCloud.getTempFileURL({
			fileList: [uploadRes.fileID]
		})

		const qrcodeUrl = urlRes.fileList[0].tempFileURL || ''

		// 保存到数据库
		const addRes = await collection.add({
			table_no: tableNo,
			scene: scene,
			qrcode: uploadRes.fileID,
			qrcode_url: qrcodeUrl,
			create_time: Date.now()
		})

		return {
			errCode: 0,
			errMsg: '生成成功',
			data: {
				_id: addRes.id,
				table_no: tableNo,
				qrcode: uploadRes.fileID,
				qrcode_url: qrcodeUrl
			}
		}
	},

	/**
	 * 获取所有桌号列表
	 * @returns {object} 桌号列表
	 */
	async getTableList() {
		const res = await collection.orderBy('create_time', 'desc').get()

		// 刷新所有二维码的临时访问 URL
		const fileIDs = res.data.map(item => item.qrcode).filter(Boolean)
		if (fileIDs.length > 0) {
			const urlRes = await uniCloud.getTempFileURL({ fileList: fileIDs })
			const urlMap = {}
			urlRes.fileList.forEach(file => {
				urlMap[file.fileID] = file.tempFileURL
			})
			res.data.forEach(item => {
				item.qrcode_url = urlMap[item.qrcode] || item.qrcode_url
			})
		}

		return {
			errCode: 0,
			data: res.data
		}
	},

	/**
	 * 删除指定桌号
	 * @param {string} tableId 数据库记录 _id
	 * @returns {object}
	 */
	async deleteTable(tableId) {
		if (!tableId) {
			return { errCode: 'PARAM_IS_NULL', errMsg: 'tableId 不能为空' }
		}

		// 先获取记录，拿到 qrcode fileID
		const record = await collection.doc(tableId).get()
		if (!record.data || record.data.length === 0) {
			return { errCode: 'NOT_FOUND', errMsg: '桌号记录不存在' }
		}

		// 删除云存储中的二维码图片
		const qrcodeFileID = record.data[0].qrcode
		if (qrcodeFileID) {
			try {
				await uniCloud.deleteFile({ fileList: [qrcodeFileID] })
			} catch (e) {
				console.error('删除云存储文件失败:', e)
			}
		}

		// 删除数据库记录
		await collection.doc(tableId).remove()

		return { errCode: 0, errMsg: '删除成功' }
	},

	/**
	 * 根据 scene 参数获取桌号信息（扫码后调用）
	 * @param {string} scene 小程序码 scene 参数
	 * @returns {object} 桌号信息
	 */
	async getTableByScene(scene) {
		if (!scene) {
			return { errCode: 'PARAM_IS_NULL', errMsg: 'scene 不能为空' }
		}

		const res = await collection.where({ scene: scene }).get()

		if (!res.data || res.data.length === 0) {
			return { errCode: 'NOT_FOUND', errMsg: '未找到对应桌号' }
		}

		return {
			errCode: 0,
			data: res.data[0]
		}
	}
}