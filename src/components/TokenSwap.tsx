import React, { useState, useCallback } from 'react';
import { useWallet } from '../context/WalletContext';

interface TokenInfo {
  symbol: string;
  name: string;
  decimals: number;
  address?: string;
}

const tokens: Record<string, TokenInfo> = {
  YD: {
    symbol: 'YD',
    name: 'YD Coin',
    decimals: 18,
    address: '0x...'
  },
  ETH: {
    symbol: 'ETH', 
    name: 'Ethereum',
    decimals: 18
  }
};

const TokenSwap: React.FC = () => {
  const [fromToken, setFromToken] = useState<string>('YD');
  const [toToken, setToToken] = useState<string>('ETH');
  const [fromAmount, setFromAmount] = useState<string>('');
  const [toAmount, setToAmount] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);

  const {
    contractService,
    refreshBalance
  } = useWallet()

  // 模拟汇率（1 ETH = 1000 ETH）
  const exchangeRate = 0.001;

  const calculateToAmount = useCallback((amount: string) => {
    if (!amount || isNaN(Number(amount))) return '';
    
    const numAmount = Number(amount);
    let converted: number;
    
    if (fromToken === 'YD' && toToken === 'ETH') {
      converted = numAmount * exchangeRate;
    } else if (fromToken === 'ETH' && toToken === 'YD') {
      converted = numAmount / exchangeRate;
    } else {
      converted = numAmount;
    }
    
    return converted.toFixed(6);
  }, [fromToken, toToken]);

  const handleFromAmountChange = (value: string) => {
    setFromAmount(value);
    setToAmount(calculateToAmount(value));
  };

  const handleToAmountChange = (value: string) => {
    setToAmount(value);
    // 反向计算
    if (!value || isNaN(Number(value))) {
      setFromAmount('');
      return;
    }
    
    const numAmount = Number(value);
    let converted: number;
    
    if (toToken === 'YD' && fromToken === 'ETH') {
      converted = numAmount * exchangeRate;
    } else if (toToken === 'ETH' && fromToken === 'YD') {
      converted = numAmount / exchangeRate;
    } else {
      converted = numAmount;
    }
    
    setFromAmount(converted.toFixed(6));
  };

  const handleSwapTokens = () => {
    setFromToken(toToken);
    setToToken(fromToken);
    setFromAmount(toAmount);
    setToAmount(fromAmount);
  };

  const resetForm = () => {
    setIsLoading(false);
    setFromAmount('')
    setToAmount('')
  }

  const handleSwap = async () => {
    if (!fromAmount || Number(fromAmount) <= 0) return;
    setIsLoading(true);

    try {
      console.log(`${fromAmount} to ${toAmount}`)
      const totalSupply = await contractService?.checkYDTokenSupply()
      if (parseInt(toAmount) > (totalSupply ?? 0)) {
        throw new Error('超出合约可兑换额度')
      }
      const receipt = await contractService?.ethToYd(fromAmount)
      if (receipt) {
        console.log(receipt)
        alert('兑换成功')
        refreshBalance()
        resetForm()
      }
    } catch (error) {
      console.log(error)
    }
  };

  return (
    <div className="token-swap">
      <div className="token-swap-header">
        <h3>代币兑换</h3>
        <div className="swap-rate">
          1 ETH ≈ {exchangeRate} YD
        </div>
      </div>

      <div className="swap-container">
        {/* From Token */}
        <div className="token-input-container">
          <div className="token-input-header">
            <span>从</span>
            <select 
              value={fromToken}
              onChange={(e) => setFromToken(e.target.value)}
              className="token-select"
            >
              {Object.keys(tokens).map(symbol => (
                <option key={symbol} value={symbol}>
                  {symbol}
                </option>
              ))}
            </select>
          </div>
          <input
            type="number"
            value={fromAmount}
            onChange={(e) => handleFromAmountChange(e.target.value)}
            placeholder="0.0"
            className="token-input"
          />
          <div className="token-info">
            {tokens[fromToken].name}
          </div>
        </div>

        {/* Swap Button */}
        <div className="swap-arrow-container">
          <button 
            onClick={handleSwapTokens}
            className="swap-arrow-btn"
          >
            ⇅
          </button>
        </div>

        {/* To Token */}
        <div className="token-input-container">
          <div className="token-input-header">
            <span>到</span>
            <select 
              value={toToken}
              onChange={(e) => setToToken(e.target.value)}
              className="token-select"
            >
              {Object.keys(tokens).map(symbol => (
                <option key={symbol} value={symbol}>
                  {symbol}
                </option>
              ))}
            </select>
          </div>
          <input
            type="number"
            value={toAmount}
            onChange={(e) => handleToAmountChange(e.target.value)}
            placeholder="0.0"
            className="token-input"
          />
          <div className="token-info">
            {tokens[toToken].name}
          </div>
        </div>

        {/* Swap Action Button */}
        <button
          onClick={handleSwap}
          disabled={!fromAmount || Number(fromAmount) <= 0 || isLoading}
          className="swap-btn"
        >
          {isLoading ? '兑换中...' : '兑换'}
        </button>

        {/* Exchange Info */}
        {fromAmount && toAmount && (
          <div className="exchange-info">
            <div className="info-row">
              <span>兑换比率</span>
              <span>1 {fromToken} = {calculateToAmount('1')} {toToken}</span>
            </div>
            <div className="info-row">
              <span>滑点容限</span>
              <span>0.5%</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default TokenSwap;