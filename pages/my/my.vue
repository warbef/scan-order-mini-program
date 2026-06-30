<template>
	<view class="wrap">
		<u-navbar :background="background" :border-bottom="false" :is-back="false"></u-navbar>

		<view class="wrap__userinfo">
			<view class="wrap__userinfo__login" @click="handleUserInfo">
				<view v-if="userInfo">尊敬的顾客，</view>
				<view>{{ userInfo ? userInfo.phone : '请先登录' }}</view>
			</view>

			<view @click="handleUserInfo">
				<u-avatar :src="userInfo ? userInfo.avatar : '/static/logo.jpg'" size="77"></u-avatar>
			</view>
		</view>

		<view class="wrap__myasset">
			<view class="wrap__myasset__points" @click="handleMyBalance">
				<view>余额</view>
				<view>
					<text>{{ userInfo ? userInfo.balance : 0 }}</text>
					<text>元</text>
				</view>
			</view>
			<view class="wrap__myasset__group"></view>
			<view class="wrap__myasset__coupon" @click="handleMyCoupon">
				<view>积分</view>
				<view>
					<text>{{ userInfo ? userInfo.points : 0 }}</text>
					<text>分</text>
				</view>
			</view>
		</view>

		<view class="wrap__cell">
			<u-cell-group :border="false">
				<u-cell-item title="骑手中心" hover-class="none" :title-style="titleStyle" :border-bottom="false"
					@click="handleRiderCenter"></u-cell-item>
				<u-cell-item title="收货地址" hover-class="none" :title-style="titleStyle" :border-bottom="false"
					@click="handleAddress"></u-cell-item>
				<u-cell-item title="问题反馈" hover-class="none" :title-style="titleStyle" :border-bottom="false">
				</u-cell-item>
				<u-cell-item title="我的客服" hover-class="none" :title-style="titleStyle" :border-bottom="false">
				</u-cell-item>
				<u-cell-item title="我的推广" hover-class="none" :title-style="titleStyle" :border-bottom="false"
					@click="handlePromotion"></u-cell-item>
			</u-cell-group>
		</view>
	</view>
</template>

<script>
	export default {
		computed: {
			userInfo() {
				return this.$store.state.userInfo
			}
		},
		data() {
			return {
				background: {
					backgroundColor: '#F5F5F5'
				},
				titleStyle: {
					fontSize: '29rpx',
					color: '#333333'
				}
			}
		},
		methods: {
			handleAddress() {
				uni.navigateTo({
					url: `/subpackageMy/myAddress/address-manage?methods=my`
				});
			},
			handleUserInfo() {
				if (this.userInfo) {
					uni.navigateTo({
						url: `/subpackageMy/infoSet/set`
					});
				} else {
					uni.navigateTo({
						url: '/subpackageHome/login/login'
					});
				}
			},
			handleMyBalance() {
				uni.navigateTo({
					url: `/subpackageMy/myBalance/balance-topup`
				});
			},
			handleMyCoupon() {
				uni.navigateTo({
					url: `/subpackageMy/myCoupon/coupon-topup`
				});
			},
			handlePromotion() {
				uni.navigateTo({
					url: `/subpackageHome/pointsMall/points-mall`
				});
			},
			handleRiderCenter() {
				uni.navigateTo({
					url: `/subpackageMy/riderCenter/rider-center`
				});
			},
			handleMyOrder(status) {
				uni.navigateTo({
					url: `/subpackageMy/myOrder/my-order?status=${status}`
				});
			}
		}
	}
</script>

<style lang="scss" scoped>
	@import '@/common/scss/my/my.scss';
</style>