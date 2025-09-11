import { ethers } from "ethers";
import YDTokenABI from '../contract/YDToken'
import TokenExchangeABI from '../contract/TokenExchange'
import UniversityABI from "../contract/University";


// 合约地址
const CONTRACT_ADDRESS = {
  localhost: {
    YDToken: '0x5FbDB2315678afecb367f032d93F642f64180aa3',
    TokenExchange: '0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512',
    University: '0x9fE46736679d2D9a65F0992F2272dE9f3c7fa6e0'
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

  private _getUniversityContract() {
    return new ethers.Contract(
      CONTRACT_ADDRESS.localhost.University,
      UniversityABI.abi,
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

  // 查询合约可兑换余额
  async checkYDTokenSupply(): Promise<number | null> {
    const ydTokenContract = this._getYDTokenContract()
    const totalSupply = await ydTokenContract.balanceOf(CONTRACT_ADDRESS.localhost.TokenExchange);
    console.log(`TokenExchange可用余额：${totalSupply}`)
    return totalSupply
  }

  // 创建课程
  async createCourse(courseId: number, price: number): Promise<string> {
    const contract = this._getUniversityContract()
    try {
      const tx = await contract.createCourse(courseId, price)
      console.log("交易发送，等待确认...", tx.hash);
      const receipt = await tx.wait()
      if (receipt) {
        console.log("课程上链成功", receipt)
      }
      return tx.hash
    } catch (error) {
      throw new Error("创建课程合约调用失败")
    }
  }

  // 授权金额
  async approveCourse(price: string, address: string = CONTRACT_ADDRESS.localhost.University) {
    const ydToken = this._getYDTokenContract()
    const amountWei = price

    return ydToken.approve(address, amountWei, {
      gasLimit: GAS_LIMITS.APPROVE
    })
  }

  // 购买课程
  async purchaseCourse(courseId: number, price: number) {
    const univContract = this._getUniversityContract()
    try {

      // 检查授权额度
      const userAddress = await this.signer.getAddress()
      const allowance = await univContract.getUserAllowance(userAddress)
      console.log("授权的代币", allowance)
      if (parseInt(allowance) < price) {
        throw new Error("末授权")
      }

      return univContract.purchaseCourse(courseId, {
        gasLimit: GAS_LIMITS.COURSE_PURCHASE
      })

    } catch (error) {
      
    }
  }
}

export default ContractService