import { createContext, useContext, ReactNode, useState, useEffect, useCallback } from 'react'
import ContractService from '../service/contractService'
import { useWallet as useWalletHook, WalletState } from '../hooks/useWallet'
import { ethers } from 'ethers'


interface WalletContextType extends WalletState {
  isConnecting: boolean
  balances: { eth: number, yd: number }
  contractService: ContractService | null
  connectWallet: () => Promise<void>
  disconnectWallet: () => void
  refreshBalance: () => Promise<void>
}

const WalletContext = createContext<WalletContextType | undefined>(undefined)

interface WalletProviderProps {
  children: ReactNode
}

export const WalletProvider: React.FC<WalletProviderProps> = ({children}) => {
  const wallet = useWalletHook()
  const [balances, setBalances] = useState({eth: 0, yd: 0})
  const [contractService, setContractService] = useState<ContractService | null>(null)

  /**
   * 刷新所有代币
   */
  const refreshBalance = useCallback(async () => {
    if (wallet.address) {
      debugger
      const balances = await contractService?.getTokenBalances(wallet.address)
      if (balances) {
        console.log("刷新余额", {
          eth: ethers.parseEther(balances.eth),
          yd: ethers.parseEther(balances.yd)
      })
      }
    }
  }, [wallet.address, contractService]);

  /**
   * 监听钱包变化，初始化合约
   */
  useEffect(() => {
    if (wallet.provider && wallet.signer) {
      const service = new ContractService(wallet.provider, wallet.signer)
      setContractService(service)
    } else {
      setContractService(null)
    }
  }, [wallet.address]) 

  const value: WalletContextType = {
    ...wallet,
    balances: balances,
    contractService,
    refreshBalance
  }

  return (
    <WalletContext.Provider value={value}>
      {children}
    </WalletContext.Provider>
  )
}

export const useWallet = (): WalletContextType => {
  const context = useContext(WalletContext)
  if (context === undefined) {
    throw new Error('useWallet must be used within a WalletProvider')
  }
  return context
}

export default WalletContext