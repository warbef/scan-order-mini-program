<template>
	<view class="wrap">
		<view v-if="orderData.orderNo">
			<view class="wrap__takein">
				<view>{{orderData.status === 0 ? '待支付' : '已完成支付'}}</view>
				<view>{{orderData.tableNo}} 桌</view>
			</view>

			<view class="wrap__list">
				<view class="wrap__list__title">商品信息</view>
				<view class="wrap__list__shopinfo" v-for="(item,index) in orderData.goodsList" :key="index">
					<view class="wrap__list__shopinfo__left">
						<view class="wrap__list__shopinfo__left__image">
							<u-image :src="item.image" width="180" height="140" border-radius="8"></u-image>
						</view>
						<view class="wrap__list__shopinfo__left__desc">
							<view>
								<view class="wrap__list__shopinfo__left__desc__shopname">{{item.name}}</view>
							</view>
							<view class="wrap__list__shopinfo__left__desc__price">
								<text>￥</text>
								<text>{{item.price}}</text>
							</view>
						</view>
					</view>
					<view class="wrap__list__shopinfo__right">x{{item.number}}</view>
				</view>
				<view class="wrap__list__prices">
					共{{orderData.goodsList.length}}件商品，合计：
					<text>￥</text>
					<text>{{orderData.totalPrice}}</text>
				</view>
			</view>

			<view class="wrap__orderinfo">
				<view class="wrap__orderinfo__title">订单信息</view>
				<view class="wrap__orderinfo__cell">
					<view>餐桌号</view>
					<view>{{orderData.tableNo}}</view>
				</view>
				<view class="wrap__orderinfo__cell">
					<view>用餐人数</view>
					<view>{{orderData.peopleNum}}人</view>
				</view>
				<view class="wrap__orderinfo__cell">
					<view>备注</view>
					<view>{{orderData.remark ? orderData.remark : '无'}}</view>
				</view>
				<view class="wrap__orderinfo__cell">
					<view>订单编号</view>
					<view>{{orderData.orderNo}}</view>
				</view>
				<view class="wrap__orderinfo__cell">
					<view>下单时间</view>
					<view>{{orderData.createTime ? formatTime(orderData.createTime) : ''}}</view>
				</view>
			</view>

			<!-- 间隔槽 -->
			<u-gap height="130"></u-gap>
		</view>
	</view>
</template>

<script>
	const ordersCloud = uniCloud.importObject('orders')

	export default {
		data() {
			return {
				orderNo: '',
				orderData: {
					tableNo: '',
					status: 0,
					goodsList: [],
					totalPrice: 0,
					remark: '',
					peopleNum: 1,
					orderNo: '',
					createTime: 0
				}
			}
		},
		onLoad(param) {
			this.orderNo = param.orderNo || ''
			if (this.orderNo) {
				this.fetchOrderDetail()
			}
		},
		methods: {
			async fetchOrderDetail() {
				try {
					const res = await ordersCloud.getOrderByNo({ orderNo: this.orderNo })
					if (res.errCode === 0) {
						this.orderData = res.data
					}
				} catch (e) {
					console.error('获取订单详情失败', e)
				}
			},
			formatTime(timestamp) {
				const date = new Date(timestamp)
				const year = date.getFullYear()
				const month = String(date.getMonth() + 1).padStart(2, '0')
				const day = String(date.getDate()).padStart(2, '0')
				const hour = String(date.getHours()).padStart(2, '0')
				const minute = String(date.getMinutes()).padStart(2, '0')
				return `${year}-${month}-${day} ${hour}:${minute}`
			}
		}
	}
</script>

<style lang="scss" scoped>
	.wrap {

		&__takein {
			background-color: white;
			margin: 20rpx 20rpx 0 20rpx;
			padding: 20rpx;
			text-align: center;
			border-radius: 18rpx;

			view:nth-child(1) {
				font-size: 38rpx;
				color: #333;
				font-weight: bold;
			}

			view:nth-child(2) {
				font-size: 24rpx;
				color: $u-type-info;
				margin-top: 10rpx;
			}
		}

		&__list {
			margin: 20rpx 20rpx 0 20rpx;
			background-color: white;
			border-radius: 18rpx;
			padding: 20rpx;

			&__title {
				font-size: 30rpx;
				color: #333;
				font-weight: bold;
			}

			&__shopinfo {
				width: 100%;
				display: flex;
				justify-content: space-between;
				align-items: flex-end;
				margin: 20rpx 0;

				&__left {
					display: flex;

					&__image {
						margin-right: 20rpx;
					}

					&__desc {
						display: flex;
						flex-direction: column;
						justify-content: space-around;

						&__shopname {
							font-weight: bold;
							color: #333;
							font-size: 28rpx;
						}

						&__price {
							display: flex;
							align-items: baseline;
							font-weight: bold;
							color: #333;
							margin-top: 20rpx;

							text:nth-child(1) {
								font-size: 20rpx;
								margin-right: 5rpx;
							}

							text:nth-child(2) {
								font-size: 30rpx;
							}
						}
					}
				}

				&__right {
					font-size: 24rpx;
					color: $u-type-info;
				}
			}

			&__prices {
				display: flex;
				justify-content: flex-end;
				font-size: 24rpx;
				color: #333333;
				align-items: baseline;
				margin-bottom: 20rpx;

				text {
					color: #FF362D;
					font-weight: bold;
				}

				text:nth-child(1) {
					font-size: 20rpx;
					margin-right: 5rpx;
				}

				text:nth-child(2) {
					font-size: 30rpx;
				}
			}
		}

		&__orderinfo {
			margin: 20rpx 20rpx 0 20rpx;
			background-color: white;
			border-radius: 18rpx;
			padding: 20rpx;

			&__title {
				font-size: 30rpx;
				color: #333;
				font-weight: bold;
			}

			&__cell {
				display: flex;
				justify-content: space-between;
				align-items: center;
				margin-top: 30rpx;
				width: 100%;

				view:nth-child(1) {
					color: $u-type-info;
					width: 32%;
				}

				view:nth-child(2) {
					color: #333;
					width: 68%;
					text-align: right;
				}
			}
		}
	}
</style>