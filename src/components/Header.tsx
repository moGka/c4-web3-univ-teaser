import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useWallet } from '../context/WalletContext'

const Header: React.FC = () => {
  const {
  isConnecting,
  isConnected,
  address,
  balance,
  connectWallet,
  disconnectWallet
} = useWallet()
  const [showWalletMenu, setShowWalletMenu] = useState(false);

  /**
   * 连接钱包
   */
  const handleConnectWallet = () => {
    connectWallet()
  };
  
  /**
   * 断开钱包
   */
  const handleDisconnectWallet = () => {
    disconnectWallet()
    setShowWalletMenu(false);
  };

  // 格式化地址
  const formatAddress: string = useMemo(() => {
    if (!address) return '';
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  }, [address]);

  // 余额
  const formatBalance: string = useMemo(() => {
    if (!balance) return '0';
    return parseFloat(balance).toFixed(4);
  }, [balance]);

  return (
    <header className="header">
      <div className="header-container">
        <div className="left-nav">
          <Link to="/" className="logo">
            <div className="logo-icon">📚</div>
            <span>Web3 School</span>
          </Link>
          <nav className="nav-links">
            <Link to="/" className="nav-link">
              <span className="nav-icon">📖</span>
              课程市场
            </Link>
            <Link to="/profile" className="nav-link">
              <span className="nav-icon">👤</span>
              个人中心
            </Link>
          </nav>
        </div>
        <div className="right-nav">
          <Link to="/create-course" className="teach-link">
            我要授课
          </Link>
          <div className="wallet-section">
            {!isConnected ? (
              <button className="btn-wallet" disabled={isConnecting} onClick={handleConnectWallet}>
                连接钱包
              </button>
            ) : (
              <div 
                className="wallet-dropdown"
                onMouseEnter={() => setShowWalletMenu(true)}
                onMouseLeave={() => setShowWalletMenu(false)}
              >
                <div className="wallet-trigger">
                  <div className="avatar">
                    {}
                  </div>
                  <span className="wallet-address">{formatAddress}</span>
                </div>
                {showWalletMenu && (
                  <div className="wallet-menu">
                    <div className="wallet-info">
                      <div className="user-avatar">
                        {}
                      </div>
                      <div className="user-details">
                        <div className="user-address">{formatAddress}</div>
                        <div className="user-name">{formatBalance}</div>
                      </div>
                    </div>
                    <button 
                      className="disconnect-btn"
                      onClick={handleDisconnectWallet}
                    >
                      断开连接
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;