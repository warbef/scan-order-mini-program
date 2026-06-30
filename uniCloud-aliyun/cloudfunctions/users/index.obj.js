// 云对象 users - 用户管理
// 手机号接口文档: https://developers.weixin.qq.com/miniprogram/dev/api-backend/open-api/phonenumber/phonenumber.getPhoneNumber.html

const crypto = require('crypto')

const db = uniCloud.database()
const collection = db.collection('users')

const WX_APPID = 'wx18be218d5a57ae52'
const WX_SECRET = '0e6301ced0347b5ed2e61f615c190710'
const TOKEN_SECRET = 'zhuohao_token_secret_2024'

let accessTokenCache = {
	token: '',
	expiresAt: 0
}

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
		expiresAt: now + (res.data.expires_in - 300) * 1000
	}

	return accessTokenCache.token
}

async function code2Session(code) {
	const res = await uniCloud.httpclient.request(
		`https://api.weixin.qq.com/sns/jscode2session?appid=${WX_APPID}&secret=${WX_SECRET}&js_code=${code}&grant_type=authorization_code`,
		{ method: 'GET', dataType: 'json' }
	)

	if (res.data.errcode) {
		throw new Error(`获取 openid 失败: ${res.data.errmsg}`)
	}

	return {
		openid: res.data.openid,
		session_key: res.data.session_key
	}
}

async function getPhoneByCode(phoneCode) {
	const accessToken = await getAccessToken()

	const res = await uniCloud.httpclient.request(
		`https://api.weixin.qq.com/wxa/business/getuserphonenumber?access_token=${accessToken}`,
		{
			method: 'POST',
			data: { code: phoneCode },
			dataType: 'json',
			contentType: 'json'
		}
	)

	if (res.data.errcode !== 0) {
		throw new Error(`获取手机号失败: ${res.data.errmsg}`)
	}

	return res.data.phone_info.phoneNumber
}

function generateToken(openid) {
	const timestamp = Date.now()
	const payload = `${openid}_${timestamp}`
	const signature = crypto.createHmac('sha256', TOKEN_SECRET).update(payload).digest('hex')
	return `${payload}_${signature}`
}

function maskUserFields(user) {
	return {
		_id: user._id,
		openid: user.openid,
		phone: user.phone,
		nickname: user.nickname,
		avatar: user.avatar,
		member_level: user.member_level,
		total_consumption: user.total_consumption,
		points: user.points,
		balance: user.balance,
		token: user.token,
		create_time: user.create_time
	}
}

module.exports = {
	_before: function () {},

	/**
	 * 微信手机号一键登录 / 模拟器手机号登录
	 * @param {string|object} loginCode wx.login 返回的 code，或模拟器传入 { phone: '13800138000' }
	 * @param {string} phoneCode getPhoneNumber 返回的 code
	 * @returns {object} 用户信息及 token
	 */
	async loginByPhone(loginCode, phoneCode) {
		// 模拟器分支：传入 { phone: '13800138000' }，直接走手机号注册/登录
		if (typeof loginCode === 'object' && loginCode.phone) {
			const phone = loginCode.phone
			const openid = 'simulator_' + crypto.createHash('md5').update(phone).digest('hex')
			const token = generateToken(openid)

			const existRes = await collection.where({ openid }).get()

			if (existRes.data && existRes.data.length > 0) {
				await collection.doc(existRes.data[0]._id).update({
					phone,
					token,
					update_time: Date.now()
				})

				const user = existRes.data[0]
				user.phone = phone
				user.token = token

				return {
					userInfo: maskUserFields(user),
					token
				}
			}

			const addRes = await collection.add({
				openid,
				phone,
				nickname: '测试用户',
				avatar: '/static/logo.jpg',
				member_level: 0,
				total_consumption: 0,
				points: 0,
				balance: 0,
				token,
				create_time: Date.now(),
				update_time: Date.now()
			})

			return {
				userInfo: {
					_id: addRes.id,
					openid,
					phone,
					nickname: '测试用户',
					avatar: '/static/logo.jpg',
					member_level: 0,
					total_consumption: 0,
					points: 0,
					balance: 0,
					token
				},
				token
			}
		}

		// 真机分支：微信手机号授权
		if (!loginCode || !phoneCode) {
			return { errCode: 'PARAM_IS_NULL', errMsg: 'loginCode 和 phoneCode 不能为空' }
		}

		const { openid } = await code2Session(loginCode)
		const phone = await getPhoneByCode(phoneCode)
		const token = generateToken(openid)

		const existRes = await collection.where({ openid }).get()

		if (existRes.data && existRes.data.length > 0) {
			await collection.doc(existRes.data[0]._id).update({
				phone,
				token,
				update_time: Date.now()
			})

			const user = existRes.data[0]
			user.phone = phone
			user.token = token

			return {
				errCode: 0,
				errMsg: '登录成功',
				data: maskUserFields(user)
			}
		}

		const addRes = await collection.add({
			openid,
			phone,
			nickname: '微信用户',
			avatar: '/static/logo.jpg',
			member_level: 0,
			total_consumption: 0,
			points: 0,
			balance: 0,
			token,
			create_time: Date.now(),
			update_time: Date.now()
		})

		return {
			errCode: 0,
			errMsg: '注册成功',
			data: {
				_id: addRes.id,
				openid,
				phone,
				nickname: '微信用户',
				avatar: '/static/logo.jpg',
				member_level: 0,
				total_consumption: 0,
				points: 0,
				balance: 0,
				token
			}
		}
	},

	/**
	 * 校验登录状态
	 * @param {string} token 登录凭证
	 * @returns {object} 用户信息
	 */
	async checkLogin(token) {
		if (!token) {
			return { errCode: 'NOT_LOGIN', errMsg: '未登录' }
		}

		const res = await collection.where({ token }).get()

		if (!res.data || res.data.length === 0) {
			return { errCode: 'NOT_LOGIN', errMsg: '登录已过期，请重新登录' }
		}

		return {
			errCode: 0,
			data: maskUserFields(res.data[0])
		}
	},

	/**
	 * 更新用户信息（昵称、头像）
	 * @param {string} token 登录凭证
	 * @param {object} userInfo 要更新的用户信息 { nickname, avatar }
	 * @returns {object}
	 */
	async updateUserInfo(token, userInfo) {
		if (!token) {
			return { errCode: 'NOT_LOGIN', errMsg: '未登录' }
		}

		const user = await collection.where({ token }).get()
		if (!user.data || user.data.length === 0) {
			return { errCode: 'NOT_LOGIN', errMsg: '用户不存在' }
		}

		const updateData = { update_time: Date.now() }
		if (userInfo.nickname !== undefined) updateData.nickname = userInfo.nickname
		if (userInfo.avatar !== undefined) updateData.avatar = userInfo.avatar

		await collection.doc(user.data[0]._id).update(updateData)

		return { errCode: 0, errMsg: '更新成功' }
	}
}