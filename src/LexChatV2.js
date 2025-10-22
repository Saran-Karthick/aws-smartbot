import React, { useState, useEffect, useRef } from "react";
import './App.css';
import { LexRuntimeV2Client, RecognizeTextCommand } from "@aws-sdk/client-lex-runtime-v2";
import { fromCognitoIdentityPool } from "@aws-sdk/credential-providers";
import BotLogo from './assets/bot.svg';
import Send from './assets/send.svg';
import { Box, Button, Card, IconButton, Paper, TextField, Typography } from "@mui/material";
import ThreeDots from './assets/threedots.svg';
import Twinkle from './assets/twinkle.svg';
import LoadingAnimation from './assets/Chat Animation.json';
import Lottie from "lottie-react";


const LexChatV2 = () => {

  const messagesEndRef = useRef(null);
  const messagesContainerRef = useRef(null);
  const menuRef = useRef(null);

  const [botButtons, setBotButtons] = useState([]);

  const scrollToBottom = () => {
    if (messagesContainerRef.current) {
      messagesContainerRef.current.scrollTop = messagesContainerRef.current.scrollHeight;
    }
  };

  const getTime = () => {
    const now = new Date();
    let hours = now.getHours();
    let minutes = now.getMinutes();
    const ampm = hours >= 12 ? "PM" : "AM";
    hours = hours % 12 || 12;
    minutes = minutes < 10 ? "0" + minutes : minutes;
    return `${hours}:${minutes}${ampm}`;
  };

  const getTimeforSession = () => {
    const now = new Date();
    let hours = now.getHours();
    let minutes = now.getMinutes();
    minutes = minutes < 10 ? "0" + minutes : minutes;
    return `${hours}${minutes}`;
  };


  const storedMessages = JSON.parse(localStorage.getItem("chatMessages")) || [
    {
      message: "Hi! I’m your shopping assistant. To help you better, please provide your email, or simply describe what you’re looking for!",
      time: getTime(),
      userMsg: false,
    },
  ];
  const storedSession = localStorage.getItem("userSession") || getTimeforSession();

  const [inputText, setInputText] = useState("");
  const [userSession, setUserSession] = useState(storedSession);
  const [messages, setMessages] = useState(storedMessages);
  const [messageLoading, setMessageLoading] = useState(false);


  useEffect(() => {
    localStorage.setItem("chatMessages", JSON.stringify(messages));
  }, [messages]);

  useEffect(() => {
    localStorage.setItem("userSession", userSession);
  }, [userSession]);

  // AWS Lex V2 Configuration
  const lexClient = new LexRuntimeV2Client({
    region: "eu-central-1",
    credentials: fromCognitoIdentityPool({
      clientConfig: { region: "eu-central-1" },
      identityPoolId: "eu-central-1:ad54ad99-02d7-42c3-8e87-bdd1f3acaf4e",
    }),
  });

  const botConfig = {
    botId: "8LXFE52UQG", // Get from Amazon Lex V2 console
    botAliasId: "TSTALIASID",
    localeId: "en_US",
    sessionId: "user-" + userSession,
  };

  const sendMessage = async (mes) => {
    setMessageLoading(true);
    if (!mes) return;

    setBotButtons([]);

    const userMessage = { message: mes, time: getTime(), userMsg: true };

    setMessages((prev) => [...prev, userMessage]);

    const command = new RecognizeTextCommand({
      ...botConfig,
      text: mes,
    });

    setInputText("");

    try {
      const response = await lexClient.send(command);
      if (response.messages) {
        let newButtons = [];
        response.messages.forEach((msg) => {
          if (msg.contentType === "ImageResponseCard" && msg.imageResponseCard.buttons) {
            newButtons = msg.imageResponseCard.buttons;
            setMessageLoading(false);
          } else {
            if(msg.content === "Hi , Welcome to Smart Agent" || msg.content === "Hello , Welcome to Smart Agen"){
              setMessageLoading(false);
              const botMessage = { message: msg.content, time: getTime(), userMsg: false };
              setMessages((prev) => [...prev, botMessage]);
              const botMessage1 = { message: "Let’s make shopping easy! Share your email or just throw me some hints on what you need!", time: getTime(), userMsg: false };
              setMessages((prev) => [...prev, botMessage1]);
            } else {
              setMessageLoading(false);
              const botMessage = { message: msg.content, time: getTime(), userMsg: false };
              setMessages((prev) => [...prev, botMessage]);
            }
          }
          setBotButtons(newButtons);
        });
      } else {
        setMessageLoading(false);
        const botMessage1 = { message: "Hmm... my brain’s on a coffee break. ☕ I couldn’t figure that out. Let’s give it another go!", time: getTime(), userMsg: false };
        setMessages((prev) => [...prev, botMessage1]);
      }
    } catch (error) {
      console.error("Lex V2 Error:", error);
    }

    
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    if(userSession === 0){
      setUserSession(getTimeforSession());
    }
  }, [userSession]);

  const [menuOpen, setMenuOpen] = useState(false);

  const clearChat = () => {
    localStorage.removeItem("chatMessages");
    localStorage.removeItem("userSession");
    setMessages([
      {
        message: "Hi! I’m your shopping assistant. To help you better, please provide your email, or simply describe what you’re looking for!",
        time: getTime(),
        userMsg: false,
      },
    ]);
    setUserSession(getTimeforSession());
    setMenuOpen(false);
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);


  const [anchorEl, setAnchorEl] = useState(null);
  const open = Boolean(anchorEl);

  const handleClick = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  return (
    <>
      <Card
        sx={{
          width: "90vw",           
          maxWidth: "400px",       
          height: "80vh",          
          maxHeight: "739px",
          flexShrink: 0,
          borderRadius: "10px 10px 20px 20px",
          backgroundColor: "#ffffff",
          boxShadow: "0px 10px 20px 5px #D9D9D9",
          position: "relative", 
          overflow: "hidden",
        }}
      >
        <Box
          sx={{
            width: "329.134px",
            height: "333.135px",
            background: "linear-gradient(180deg, rgba(24, 75, 255, 0) 0%, rgba(255, 255, 255, 0.69) 100%)",
            boxShadow: "200px 200px 200px rgba(0, 0, 0, 0.4)", 
            filter: "blur(40px)",
            marginTop: '-350px',
            marginLeft: '150px',
            position: "absolute",
          }}
        />

        <Box
          sx={{
            width: "100%",
            height: "100%",
            background: "linear-gradient(180deg, rgba(24, 75, 255, 0) 0%, rgba(255, 255, 255, 0.69) 100%)",
            boxShadow: "200px 200px 200px rgba(0, 0, 0, 0.4)",
            borderRadius: "9999px",
            filter: "blur(100px)",
            marginTop: "300px",
            marginLeft: "-550px",
            position: "absolute",
          }}
        />

        <Box
          sx={{
            width: "100%",
            height: "100%",
            background: "transparent",
            backdropFilter: "blur(50px)",
            position: "absolute",
            top: 0,
            left: 0,
            borderRadius: "10px 10px 20px 20px",
            overflow: 'hidden',
            display: 'flex',
            flexDirection: 'column'
          }}
        >
          <Box>
            <Box
              sx={{
                width: "100%",
                height: "88px",
                backgroundColor: "transparent",
                paddingX: '30px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                boxShadow: "0px 4px 6px rgba(0, 0, 0, 0.3)",
              }}
            >
              <Box sx={{ display: 'flex' }} >
                <Box
                  component="img"
                  className="botLogo"
                  src={BotLogo}
                  alt="logo"
                  sx={{
                    width: "37px",
                    height: "37px",
                  }}
                />
                <Box
                  sx={{
                    marginLeft: '15px'
                  }}
                >
                  <Typography sx={{ fontFamily: 'DM Sans', fontSize: '14px', fontWeight: '700', fontStyle: 'normal' }} >Smart Bot</Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center' }} >
                    <Box
                      sx={{
                        width: "8px",
                        height: "8px",
                        background: "#7DDE86",
                        borderRadius: "9999px",
                      }}
                    />
                    <Typography
                      sx={{
                        display: "flex",
                        flexDirection: "column",
                        justifyContent: "center",
                        color: "#72777A",
                        fontSize: 12,
                        fontFamily: "DM Sans",
                        fontWeight: 500,
                        lineHeight: "16px",
                        wordWrap: "break-word",
                        marginLeft: '4px'
                      }}
                    >
                      Active
                    </Typography>
                  </Box>
                </Box>
              </Box>

              <Box
                sx={{
                  width: "37px",
                  height: "37px",
                  background: "white",
                  borderRadius: "9999px",
                  border: "1px solid #E3E5E5",
                  display: 'flex',
                  alignItems: 'center',
                  marginRight: '70px',
                  cursor: "pointer",
                }}
                onClick={() => setMenuOpen(!menuOpen)}
                ref={menuRef}
              >
                <Box
                  component="img"
                  className="botLogo"
                  src={ThreeDots}
                  alt="logo"
                  sx={{
                    width: "25px", 
                    height: "25px",
                    marginLeft: '6px' 
                  }}
                />
                {menuOpen && (
                  <div className="dropdown-menu">
                    <button onClick={clearChat}>Clear Chat</button>
                  </div>
                )}
              </Box>
            </Box>
          </Box>

          {/* Msg Space */}

          { messages.length === 0 && <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              flexGrow: '1'
            }}
          >
            <Box
              component="img"
              src={Twinkle}
              alt="Send"
              sx={{ width: "33px", height: "33px" }}
            />
            <Typography
              sx={{
                width: "100%",
                textAlign: "center",
                color: "#160211",
                fontSize: 24,
                fontFamily: "Manrope",
                fontWeight: 400,
                wordWrap: "break-word",
                marginTop: '48px'
              }}
            >
              Ask our BOT anything
            </Typography>
          </Box>}

          <Box
            ref={messagesContainerRef}
            sx={{
              height: "100%",
              overflowY: "auto",
              paddingBottom: "8px",
              display: "flex",
              flexDirection: "column",
              backgroundSize: "100px",
              flexGrow: '1',
              marginTop: '5px',
              "&::-webkit-scrollbar": {
                width: "4px",
              },
              "&::-webkit-scrollbar-thumb": {
                backgroundColor: "#d3d3d3",
                borderRadius: "10px",
              },
              "&::-webkit-scrollbar-track": {
                backgroundColor: "transparent",
              },    
            }}
          >
            {messages.map((msg, index) => (
              <Box key={index} sx={{ display: "flex", flexDirection: "column", marginX: '10px' }}>
                <Paper
                  sx={{
                    padding: "16px",
                    maxWidth: "70%",
                    wordWrap: "break-word",
                    overflowWrap: "break-word",
                    whiteSpace: "pre-wrap",
                    alignSelf: msg.userMsg ? "flex-end" : "flex-start",
                    backgroundColor: msg.userMsg ? "#F2F4F5" : "#ffffff",
                    color: msg.userMsg ? "black" : "#545454",
                    borderRadius: msg.userMsg
                      ? "24px 24px 0px 24px"
                      : "0px 24px 24px 24px",
                    margin: msg.userMsg ? "4px 5px 4px auto" : "4px auto 4px 5px",
                    fontSize: "16px",
                    fontFamily: 'DM Sans'
                  }}
                >
                  {msg.message}
                </Paper>
                <Typography
                  sx={{
                    alignSelf: msg.userMsg ? "flex-end" : "flex-start",
                    marginRight: msg.userMsg ? "5px" : "0px",
                    marginLeft: msg.userMsg ? "0px" : "5px",
                    fontSize: "12px",
                    color: "#72777A",
                    marginTop: '3px',
                    fontFamily: 'DM Sans'
                  }}
                >
                  {msg.time}
                </Typography>
              </Box>
            ))}
            { messageLoading && <Lottie
              animationData={LoadingAnimation}
              loop={true}
              style={{ width: 150, height: 150 }} // Adjust the size
            />}
            <Box ref={messagesEndRef} />
          </Box>


          {
            botButtons.length > 0 &&
            <Box
              sx={{
                display: "flex",
                gap: "10px",
                justifyContent: "center",
                marginTop: "5px",
              }}
            >
              {botButtons.map((button, index) => (
                <Button
                  key={index}
                  variant="contained"
                  onClick={() => sendMessage(button.value)}
                  sx={{
                    backgroundColor: "#DDDDDD",
                    color: "#545454",
                    padding: "6px 12px",
                    borderRadius: "16px",
                    fontSize: "14px",
                    fontFamily: 'DM Sans',
                    textTransform: "none", 
                    marginBottom: '15px'
                  }}
                >
                  {button.text}
                </Button>
              ))}
            </Box>
          }




          <Box
            sx={{
              height: "40px",
              width: "100%",
              borderRadius: "0 0 20px 20px",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              marginBottom: '10px'
            }}
          >
            <Box
              sx={{
                display: "flex",
                padding: "1px",
                height: "43px",
                width: "95%",
                borderRadius: "50px",
                backgroundColor: "#ffffff",
                alignItems: "center",
                border: '1px solid #8C8C8C80'
              }}
            >
              <TextField
                variant="standard"
                fullWidth
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder="Type a message..."
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    sendMessage(inputText);
                  }
                }}
                InputProps={{
                  disableUnderline: true,
                  sx: {
                    borderRadius: "50px",
                    backgroundColor: "#ffffff",
                    padding: "8px",
                    fontSize: "14px",
                  },
                }}
              />
              <IconButton
                onClick={() => sendMessage(inputText)} 
                sx={{ p: "5px" }}>
                <Box
                  component="img"
                  src={Send}
                  alt="Send"
                  sx={{ width: "33px", height: "33px" }}
                />
              </IconButton>
            </Box>
          </Box>


        </Box>

      </Card>
    </>

  );
};

export default LexChatV2;
