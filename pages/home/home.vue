<template>
	<view class="wrap">

		<view v-if="swiperList.length">
			<u-swiper :list="swiperList" height="600" border-radius="0" mode="none"></u-swiper>
		</view>

		<view class="wrap__userinfo" @click="handleLogin">
			<view class="wrap__userinfo__left">
				<view>
					<u-image
						:src="userInfo ? userInfo.avatar : '/static/logo.jpg'"
						width="60"
						height="60"
						border-radius="50%"
						lazy-load
					></u-image>
				</view>
				<view class="wrap__userinfo__left__nickname">
					{{ userInfo ? userInfo.nickname : '尊敬的用户' }}
				</view>
			</view>
			<view class="wrap__userinfo__right">
				<view>{{ userInfo ? userInfo.phone : '注册/登录' }}</view>
			</view>
		</view>

		<view class="wrap__menu">
			<view class="wrap__menu__box" @click="handlePointSingle('takein')">
				<view>
					<u-image src="/static/img/home/icon-1.jpg" width="180" height="180" lazy-load></u-image>
				</view>
				<view class="wrap__menu__box__name">门店堂食</view>
				<view class="wrap__menu__box__desc">提前点免排队</view>
			</view>

			<view class="wrap__menu__group"></view>

			<view class="wrap__menu__box" @click="handlePointSingle('takeout')">
				<view>
					<u-image src="/static/img/home/icon-2.jpg" width="180" height="180" lazy-load></u-image>
				</view>
				<view class="wrap__menu__box__name">外卖配送</view>
				<view class="wrap__menu__box__desc">外卖及时送达</view>
			</view>
		</view>

		<view class="wrap__pointsmall" @click="handleMyPromotion">
			<view>
				<u-image src="/static/img/home/promotion.png" width="180" height="180" lazy-load></u-image>
			</view>
			<view>
				<view class="wrap__pointsmall__mypoint">我的推广</view>
				<view class="wrap__pointsmall__pointdesc">
					推广奖励实时到账，支持余额提现
					<u-icon name="arrow-right" size="24"></u-icon>
				</view>
			</view>
		</view>

		<!-- 扫码桌号弹窗 -->
		<u-modal
			v-model="tableModalShow"
			title="桌号信息"
			:show-cancel-button="false"
			:show-confirm-button="true"
			confirm-text="确认"
			@confirm="handleTableConfirm"
			:mask-close-able="false"
		>
			<view class="table-modal-content">
				<view class="table-modal-content__table">
					当前桌号：<text class="table-modal-content__table__no">{{ tableNo }}</text>
				</view>
				<view class="table-modal-content__diner">
					<text>用餐人数：</text>
					<u-number-box
						v-model="dinerCount"
						:min="1"
						:max="20"
						:step="1"
					></u-number-box>
				</view>
			</view>
		</u-modal>
	</view>
</template>

<script>
	const ORDER_TYPE = {
		TAKE_IN: 'takein',
		TAKE_OUT: 'takeout'
	};

	const zhuohaoCloud = uniCloud.importObject('zhuohao')

	export default {
		data() {
			return {
				userinfo: {},
				swiperList: [{
					image: '/static/img/home/banner.jpg'
				}],
				tableModalShow: false,
				tableNo: '',
				dinerCount: 1,
				tableScene: ''
			}
		},
		computed: {
			userInfo() {
				return this.$store.state.userInfo
			}
		},
		onLoad(options) {
			const scene = options.scene
			if (scene) {
				const decodedScene = decodeURIComponent(scene)
				if (this.userInfo) {
					this.handleSceneScan(decodedScene)
				} else {
					this.$store.commit('SET_SCAN_SCENE', decodedScene)
					uni.reLaunch({ url: '/subpackageHome/login/login' })
				}
			}
		},
		onShow() {
			const scanScene = this.$store.state.scanScene
			if (scanScene && this.userInfo) {
				this.$store.commit('SET_SCAN_SCENE', '')
				this.handleSceneScan(scanScene)
			}
		},
		methods: {
			handleLogin() {
				if (this.userInfo) {
					uni.switchTab({ url: '/pages/my/my' })
				} else {
					uni.navigateTo({ url: '/subpackageHome/login/login' })
				}
			},
			handlePointSingle(type) {
				this.$store.commit('SET_ORDER_TYPE', type);
				uni.navigateTo({
					url: `/subpackageHome/pointSingle/point-single`
				});
			},
			handleMyPromotion() {
				uni.navigateTo({
					url: `/subpackageHome/pointsMall/points-mall`
				});
			},
			async handleSceneScan(scene) {
				uni.showLoading({ title: '加载中...', mask: true })
				try {
					const res = await zhuohaoCloud.getTableByScene(scene)
					uni.hideLoading()
					if (res.errCode === 0 && res.data) {
						this.tableNo = res.data.table_no
						this.tableScene = res.data.scene
						this.dinerCount = 1
						this.tableModalShow = true
					} else {
						uni.showToast({ title: '未识别到桌号信息', icon: 'none' })
					}
				} catch (e) {
					uni.hideLoading()
					uni.showToast({ title: '获取桌号信息失败', icon: 'none' })
				}
			},
			handleTableConfirm() {
				this.$store.commit('SET_TABLE_INFO', {
					table_no: this.tableNo,
					scene: this.tableScene
				})
				this.$store.commit('SET_DINER_COUNT', this.dinerCount)
				this.tableModalShow = false
				uni.showToast({ title: `已确认桌号 ${this.tableNo}，${this.dinerCount}人用餐`, icon: 'success' })
			}
		}
	}
</script>

<style lang="scss">
	@import '@/common/scss/home/home.scss';

	.table-modal-content {
		padding: 20rpx 0;

		&__table {
			font-size: 30rpx;
			color: #333;
			text-align: center;
			margin-bottom: 30rpx;

			&__no {
				color: #0A3D28;
				font-weight: bold;
				font-size: 36rpx;
			}
		}

		&__diner {
			display: flex;
			align-items: center;
			justify-content: center;
			font-size: 28rpx;
			color: #333;
		}
	}
</style>