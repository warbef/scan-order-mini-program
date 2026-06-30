<script>
	const usersCloud = uniCloud.importObject('users')

	export default {
		onLaunch: function() {
			console.log('App Launch')
			this.checkLoginStatus()
		},
		onShow: function() {
			console.log('App Show')
		},
		onHide: function() {
			console.log('App Hide')
		},
		methods: {
			async checkLoginStatus() {
				const token = uni.getStorageSync('token')
				if (!token) return

				try {
					const res = await usersCloud.checkLogin(token)
					if (res.errCode === 0) {
						this.$store.commit('SET_USER_INFO', res.data)
					} else {
						this.$store.commit('LOGOUT')
					}
				} catch (e) {
					console.error('校验登录状态失败:', e)
				}
			}
		}
	}
</script>

<style lang="scss">
	/*每个页面公共css */
	@import "./uni_modules/vk-uview-ui/index.scss";
	/*menu scss */
	@import '~@/static/styles/app.scss';
</style>