// 云对象教程: https://uniapp.dcloud.net.cn/uniCloud/cloud-obj
// jsdoc语法提示教程：https://ask.dcloud.net.cn/docs/#//ask.dcloud.net.cn/article/129
const db = uniCloud.database()
const dbCmd = db.command

module.exports = {
	_before: function () {
		// 通用预处理器
	},

	/**
	 * 创建预下单订单
	 * @param {string} tableNo 餐桌号
	 * @param {string} openid 用户唯一标识
	 * @param {Array} goodsList 商品数组 [{image, name, price, number}]
	 * @param {number} totalPrice 订单总金额
	 * @param {string} remark 用户备注
	 * @param {number} peopleNum 用餐人数
	 * @returns {object} 完整订单信息
	 */
	async createOrder({
		tableNo,
		openid,
		goodsList,
		totalPrice,
		remark = '',
		peopleNum = 1
	}) {
		if (!tableNo || !openid || !goodsList || !totalPrice) {
			return {
				errCode: 1,
				errMsg: '参数不完整：tableNo、openid、goodsList、totalPrice 为必填'
			}
		}

		const now = Date.now()
		const orderNo = 'ORD' + now + Math.floor(Math.random() * 1000)

		const orderData = {
			tableNo,
			openid,
			goodsList,
			totalPrice,
			remark,
			peopleNum,
			orderNo,
			status: 0,
			createTime: now
		}

		const res = await db.collection('orders').add(orderData)

		return {
			errCode: 0,
			errMsg: '下单成功',
			data: {
				_id: res.id,
				...orderData
			}
		}
	},

	/**
	 * 查询当前用户个人订单
	 * @param {string} openid 用户唯一标识
	 * @returns {object} 用户订单列表
	 */
	async getUserOrders({ openid }) {
		if (!openid) {
			return {
				errCode: 1,
				errMsg: 'openid 不能为空'
			}
		}

		const res = await db.collection('orders')
			.where({ openid })
			.orderBy('createTime', 'desc')
			.get()

		return {
			errCode: 0,
			errMsg: '查询成功',
			data: res.data
		}
	},

	/**
	 * 商家后台全店订单分页查询
	 * @param {string} tableNo 筛选桌号，空则查全部
	 * @param {number} status 筛选状态，空则查全部
	 * @param {number} pageNum 页码
	 * @param {number} pageSize 每页条数
	 * @returns {object} 分页订单数据
	 */
	async getShopOrders({
		tableNo = '',
		status,
		pageNum = 1,
		pageSize = 20
	}) {
		const where = {}

		if (tableNo) {
			where.tableNo = tableNo
		}

		if (status !== undefined && status !== null && status !== '') {
			where.status = Number(status)
		}

		const skip = (pageNum - 1) * pageSize

		const [listRes, countRes] = await Promise.all([
			db.collection('orders')
				.where(where)
				.orderBy('createTime', 'desc')
				.skip(skip)
				.limit(pageSize)
				.get(),
			db.collection('orders')
				.where(where)
				.count()
		])

		return {
			errCode: 0,
			errMsg: '查询成功',
			data: {
				list: listRes.data,
				total: countRes.total,
				pageNum,
				pageSize,
				totalPages: Math.ceil(countRes.total / pageSize)
			}
		}
	},

	/**
	 * 根据订单号查询单条订单详情
	 * @param {string} orderNo 订单编号
	 * @returns {object} 订单详情
	 */
	async getOrderByNo({ orderNo }) {
		if (!orderNo) {
			return {
				errCode: 1,
				errMsg: 'orderNo 不能为空'
			}
		}

		const res = await db.collection('orders')
			.where({ orderNo })
			.get()

		if (res.data.length === 0) {
			return {
				errCode: 2,
				errMsg: '订单不存在'
			}
		}

		return {
			errCode: 0,
			errMsg: '查询成功',
			data: res.data[0]
		}
	},

	/**
	 * 收银台修改订单支付状态
	 * @param {string} orderNo 订单编号
	 * @returns {object} 更新结果
	 */
	async updateOrderPayStatus({ orderNo }) {
		if (!orderNo) {
			return {
				errCode: 1,
				errMsg: 'orderNo 不能为空'
			}
		}

		const res = await db.collection('orders')
			.where({ orderNo })
			.update({ status: 1 })

		if (res.updated === 0) {
			return {
				errCode: 2,
				errMsg: '未找到该订单或已支付'
			}
		}

		return {
			errCode: 0,
			errMsg: '支付状态更新成功',
			data: {
				updated: res.updated
			}
		}
	}
}