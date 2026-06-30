<template>
	<view class="wrap">
		<view class="wrap__image">
			<u-image src="/static/logo.jpg" width="150" height="150" border-radius="500"></u-image>
		</view>
		<view class="wrap__title">成为会员，立享更多优惠福利</view>
		<view class="wrap__desc">授权绑定手机号 为您提供更好的服务</view>
		<button
			class="wrap__btn"
			open-type="getPhoneNumber"
			@getphonenumber="handleGetPhoneNumber"
			:loading="loginLoading"
			:disabled="loginLoading"
		>
			一键登录
		</button>
	</view>
</template>

<script>
	const usersCloud = uniCloud.importObject('users')

	export default {
		data() {
			return {
				loginLoading: false
			}
		},
		methods: {
			async handleGetPhoneNumber(e) {
				// 模拟器环境：调用后端模拟登录接口，用户数据入库
				if (wx.getSystemInfoSync().platform === 'devtools') {
					this.loginLoading = true
					uni.showLoading({ title: '登录中...', mask: true })
					try {
						const res = await usersCloud.loginByPhone({ phone: '13800138000' })
						uni.hideLoading()
						if (res.token && res.userInfo) {
							this.$store.commit('SET_USER_INFO', res.userInfo)
							this.$store.commit('SET_TOKEN', res.token)
							uni.setStorageSync('token', res.token)
							uni.showToast({ title: '登录成功', icon: 'success' })
							setTimeout(() => {
								this.navigateAfterLogin()
							}, 800)
						} else {
							uni.showToast({ title: '登录失败，请重试', icon: 'none' })
						}
					} catch (e) {
						uni.hideLoading()
						uni.showToast({ title: '登录失败，请重试', icon: 'none' })
					} finally {
						this.loginLoading = false
					}
					return
				}

				const phoneCode = e.detail.code
				if (!phoneCode) {
					uni.showToast({ title: '获取手机号失败，请重试', icon: 'none' })
					return
				}

				this.loginLoading = true
				uni.showLoading({ title: '登录中...', mask: true })

				try {
					const loginRes = await uni.login({ provider: 'weixin' })
					const loginCode = loginRes.code

					const res = await usersCloud.loginByPhone(loginCode, phoneCode)

					uni.hideLoading()

					if (res.errCode === 0) {
						this.$store.commit('SET_USER_INFO', res.data)
						this.$store.commit('SET_TOKEN', res.data.token)

						uni.showToast({ title: res.errMsg, icon: 'success' })

						setTimeout(() => {
							this.navigateAfterLogin()
						}, 800)
					} else {
						uni.showToast({ title: res.errMsg, icon: 'none' })
					}
				} catch (e) {
					uni.hideLoading()
					uni.showToast({ title: '登录失败，请重试', icon: 'none' })
				} finally {
					this.loginLoading = false
				}
			},
			navigateAfterLogin() {
				const scanScene = this.$store.state.scanScene
				if (scanScene) {
					uni.reLaunch({
						url: `/pages/home/home?scene=${encodeURIComponent(scanScene)}`
					})
				} else {
					uni.reLaunch({
						url: '/pages/home/home'
					})
				}
			}
		}
	}
</script>

<style lang="scss" scoped>
	@import '@/common/scss/login/login.scss';
</style>