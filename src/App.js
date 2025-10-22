import { useState, useEffect, useRef } from 'react';
import './App.css';
import CategoryOne from '../src/assets/cat1.png';
import CategoryTwo from '../src/assets/cat2.png';
import CategoryThree from '../src/assets/cat3.png';
import CategoryFour from '../src/assets/cat4.png';
import Banner from '../src/assets/banner new-min.jpg';
import LexChatV2 from './LexChatV2';
import BotLogo from './assets/bot.svg';
import { Box, Fade, Paper } from '@mui/material';

function App() {


  const [isChatOpen, setIsChatOpen] = useState(false);
  const chatRef = useRef(null);

  const toggleChat = () => {
    setIsChatOpen(prev => !prev);
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (chatRef.current && !chatRef.current.contains(event.target)) {
        setIsChatOpen(false);
      }
    };

    if (isChatOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    } else {
      document.removeEventListener('mousedown', handleClickOutside);
    }

    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isChatOpen]);


  const [anchorEl, setAnchorEl] = useState(null);
  const open = Boolean(anchorEl);

  const handleClick = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  return (
    <div className="homepage">
      {/* Header */}
      <header className="header">
        <div className="logo" style={{ fontWeight: 'bold', fontSize: '20px' }} >Shoppy Cart</div>
        <div className="search-bar">
          <input type="text" placeholder="Search for products" />
        </div>
        <div className="user-profile">User</div>
      </header>

      {/* Banner */}
      <div className="banner">
        <img src={Banner} className='bannerImg' alt="img" />
        <p className='bannerText' >Welcome to Our Store</p>
        <p className='bannerTextDes' >It is a long established fact that a reader will be distracted by the readable content of a 
          page when looking at its layout. The point of using Lorem Ipsum is that it has a more-or-less 
          normal distribution of letters, as opposed to using 'Content here, content here', making it look 
          like readable English.</p>
      </div>

      {/* Shop by Category */}
      <section className="categories">
        <h2>Shop by Category</h2>
        <div className="category-cards">
          <div className="card">
            <img src={CategoryOne} className='cardImg' alt="img" /> 
            <p className='cardTitle' >Men's Shoes</p> 
          </div>
          <div className="card">
            <img src={CategoryTwo} className='cardImg' alt="img" /> 
            <p className='cardTitle' >Running Shoes</p> 
          </div>
          <div className="card">
            <img src={CategoryThree} className='cardImg' alt="img" /> 
            <p className='cardTitle' >Casual Shoes</p> 
          </div>
          <div className="card">
            <img src={CategoryFour} className='cardImg' alt="img" /> 
            <p className='cardTitle' >Women's Shoes</p> 
          </div>
        </div>
      </section>

      {/* Chat Icon */}
      {!isChatOpen && (<div className="chat-icon" onClick={toggleChat}>
        <img className="botLogoHome" src={BotLogo} alt="logo" />
      </div>)}

      <Fade in={isChatOpen} timeout={300}>
        <Box
          component={Paper}
          elevation={4}
          ref={chatRef}
          sx={{
            position: "fixed",
            bottom: 20,
            right: 20,
            backgroundColor: "white",
            borderRadius: 2,
            overflow: "hidden",
            width: '400px',
          }}
        >
          <LexChatV2 />
        </Box>
      </Fade>

      {/* Footer */}
      <footer className="footer">
        <p>&copy; 2025 Your Company. All rights reserved.</p>
      </footer>
    </div>
  );
}

export default App;