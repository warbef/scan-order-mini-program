let store = null

import {
	createStore
} from 'vuex'
store = createStore({
	state: {
		orderType: 'takein',
		addressInfo: {
			address:'北京市东城区王府井大街',
			house_number:'88号',
			name:'Kaiyuan_Q',
			phone:'18888888888'
		},
		remark: '',
		tableInfo: {
			table_no: '',
			scene: '',
			_id: ''
		},
		dinerCount: 1,
		userInfo: null,
		token: uni.getStorageSync('token') || '',
		scanScene: ''
	},
	mutations: {
		SET_ORDER_TYPE(state, orderType) {
			state.orderType = orderType
		},
		SET_ADDRESS(state, addressInfo) {
			state.addressInfo = addressInfo
		},
		SET_REMARK(state, remark) {
			state.remark = remark
		},
		SET_TABLE_INFO(state, tableInfo) {
			state.tableInfo = tableInfo
		},
		SET_DINER_COUNT(state, count) {
			state.dinerCount = count
		},
		SET_USER_INFO(state, userInfo) {
			state.userInfo = userInfo
		},
		SET_TOKEN(state, token) {
			state.token = token
			uni.setStorageSync('token', token)
		},
		SET_SCAN_SCENE(state, scene) {
			state.scanScene = scene
		},
		LOGOUT(state) {
			state.userInfo = null
			state.token = ''
			state.scanScene = ''
			uni.removeStorageSync('token')
		}
	}
})

export default store