import { ethers } from "ethers";
import YDTokenABI from '../contract/YDToken'
import TokenExchangeABI from '../contract/TokenExchange'


// 合约地址
const CONTRACT_ADDRESS = {
  localhost: {
    YDToken: '0xc6e7DF5E7b4f2A278906862b61205850344D4e7d',
    TokenExchange: '0x59b670e9fA9D0A427751Af201D676719a970857b'
  }
}

const GAS_LIMITS = {
  APPROVE: 100000,
  TRANSFER: 150000,
  COURSE_CREATE: 200000,
  COURSE_PURCHASE: 200000,
  COURSE_COMPLETE: 200000,
  SWAP: 300000,
  LIQUIDITY: 400000,
} as const

interface DisplayBalances {
  yd: string
  eth: string
}

export class ContractService {
  private provider: ethers.BrowserProvider
  private signer: ethers.Signer
  private network: 'localhost' = 'localhost'

  constructor(provide: ethers.BrowserProvider, signer: ethers.Signer) {
    this.provider = provide
    this.signer = signer
  }

  // 合约实例
  private _getYDTokenContract() {
    return new ethers.Contract(
      CONTRACT_ADDRESS.localhost.YDToken,
      YDTokenABI.abi,
      this.signer
    )
  }

  private _getTokenExchangeContract() {
    return new ethers.Contract(
      CONTRACT_ADDRESS.localhost.TokenExchange,
      TokenExchangeABI.abi,
      this.signer
    )
  }

  // 统一错误处理
  private _handleError(error: any, operation: string): never {
    console.error(`${operation}失败:`, error);
    throw error;
  }

  // 检查代币授权
  private async checkTokenApproval(
    tokenContract: ethers.Contract,
    spender: string,
    amount: bigint
  ) {
    const userAddress = await this.signer.getAddress()
    const allowance = await tokenContract.allowance(userAddress, spender)

    if (allowance < amount) {
      const approveTx = await tokenContract.approve(spender, amount, {
        gasLimit: GAS_LIMITS.APPROVE
      })

      await approveTx.await()
    }
  }

  // 获取Token的余额
  async getTokenBalances(address: string): Promise<DisplayBalances> {

    try {
      const tokenContract = this._getYDTokenContract()
      const [ethBalance ,ydBalance] = await Promise.all([
        this.provider.getBalance(address),
        tokenContract.balanceOf(address)
      ])
      return {
        eth: ethers.formatEther(ethBalance),
        yd: ethers.formatEther(ydBalance),
      }
    } catch (error) {
      this._handleError(error, "获取余额")
    }
  }

  // ETH 兑换 YD
  async ethToYd (amount: string): Promise<any> {

    const exchangeContract = this._getTokenExchangeContract()
    const amountToWei = ethers.parseEther(amount)
    try {
      const tx = await exchangeContract.ethToYd({
        value: amountToWei,
        limit: GAS_LIMITS.SWAP
      })
      console.log("交易发送，等待确认...", tx.hash);
      const receipt = await tx.wait()
      console.log("✅ ETH 兑换 YD 成功", receipt)
      return receipt

    } catch (error) {
      throw new Error('❌ ETH 兑换 YD 失败')
    }
  }

  async checkYDTokenSupply(): Promise<number | null> {
    const ydTokenContract = this._getYDTokenContract()
    const totalSupply = await ydTokenContract.balanceOf("0x59b670e9fA9D0A427751Af201D676719a970857b");
    console.log(`TokenExchange可用余额：${totalSupply}`)
    return totalSupply
  }
}

export default ContractService