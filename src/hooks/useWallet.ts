import { useState, useEffect, useCallback } from "react";
import { ethers } from 'ethers'

interface EthereumWindow extends Window {
  ethereum?: any;
}

declare const window: EthereumWindow;

export interface WalletState {
  isConnected: boolean;
  address: string | null;
  balance: string | null;
  chainId: string | null;
  provider: ethers.BrowserProvider | null;
  signer: ethers.JsonRpcSigner | null;
}

export const useWallet = () => {
  const [walletState, setWalletState] = useState<WalletState>({
    isConnected: false,
    address: null,
    balance: null,
    chainId: null,
    provider: null,
    signer: null,
  });

  const [isConnecting, setIsConnecting] = useState(false);
  const [error, setError] = useState<string | null>(null)

  const updateWalletState = useCallback(async (provider: ethers.BrowserProvider) => {
    console.log('更新钱包状态')
    try {
      const signer = await provider.getSigner()
      const address = await signer.getAddress()
      const balance = await provider.getBalance(address)
      const network = await provider.getNetwork()

      const chainId = `0x${network.chainId.toString(16)}`;
      console.log('当前网络信息:', {
        name: network.name,
        chainId: network.chainId.toString(),
        hexChainId: chainId
      })

      setWalletState({
        isConnected: true,
        address,
        balance: ethers.formatEther(balance),
        chainId,
        provider,
        signer
      })
    } catch (error: any) {
      console.error("Error updating wallet state", error)
      if (
        error?.code === "NETWORK_ERROR" ||
        error?.message?.includes("network changed")
      ) {
        console.log("Network change detected, will reconnect automatically")
        return
      } else if (error.code === -32603) {
        setError("网络连接问题， 请稍后重试")
      } else if (error.code === -4001) {
        setError("用户拒绝了连接请求")
      } else {
        setError("钱包连接失败， 请检查网络")
      }
    }
  }, [])

  /**
   * 链接钱包
   */
  const connectWallet = useCallback(async () => {
    if (!window.ethereum) {
      setError("请安装 MetaMask 钱包")
      return
    }

    setIsConnecting(true)
    setError(null)

    try {
      // 先检查当前网络
      console.log('🔍 连接前检查网络...')
      const chainId = await window.ethereum.request({ method: 'eth_chainId' })
      console.log('MetaMask 当前网络 chainId:', chainId)
      
      await window.ethereum.request({
        method: 'eth_requestAccounts'
      })
      
      const provider = new ethers.BrowserProvider(window.ethereum)
      await updateWalletState(provider)

      setIsConnecting(false)

    } catch (error: any) {
      console.error("Error connecting wallet:", error)
      setError(error.message || "钱包连接失败")
      setIsConnecting(false)
    }
  }, [updateWalletState])

  /**
   * 断开钱包链接
   */
  const disconnectWallet = useCallback(() => {
    setWalletState({
      isConnected: false,
      address: null,
      balance: null,
      chainId: null,
      provider: null,
      signer: null,
    })
  }, [])

  /**
   * 监听钱包事件 - 只在应用启动时设置一次
   */
  useEffect(() => {
    if (!window.ethereum) return
    
    const handleAccountsChanged = async (accounts: string[]) => {
      console.log('👤 账户变化:', accounts)
      if (accounts.length === 0) {
        disconnectWallet()
      } else {
        // 重新创建 provider 确保获取最新网络信息
        try {
          const newProvider = new ethers.BrowserProvider(window.ethereum)
          await updateWalletState(newProvider)
        } catch (error) {
          console.error('账户变化处理失败:', error)
        }
      }
    }
    
    const handleChainChanged = async (chainId: string) => {
      console.log('🔄 网络变化:', chainId)
      try {
        // 重新创建 provider 确保获取最新网络信息
        const newProvider = new ethers.BrowserProvider(window.ethereum)
        await updateWalletState(newProvider)
      } catch (error) {
        console.error('网络变化处理失败:', error)
        setError('网络切换失败')
      }
    }
    
    // 添加监听器
    window.ethereum.on('accountsChanged', handleAccountsChanged)
    window.ethereum.on('chainChanged', handleChainChanged)

    return () => {
      // 清理监听器
      window.ethereum?.removeListener('accountsChanged', handleAccountsChanged)
      window.ethereum?.removeListener('chainChanged', handleChainChanged)
    }
  }, []) // 空依赖数组，只在挂载时设置一次

  /**
   * 专门处理钱包状态更新的 effect
   */
  useEffect(() => {
    // 这里可以添加状态变化后的副作用逻辑
    if (walletState.isConnected) {
      console.log('✅ 钱包已连接:', {
        address: walletState.address,
        chainId: walletState.chainId,
        balance: walletState.balance
      })
    }
  }, [walletState.isConnected, walletState.address, walletState.chainId])

  
  return {
    ...walletState,
    isConnecting,
    connectWallet,
    disconnectWallet,
  }

}