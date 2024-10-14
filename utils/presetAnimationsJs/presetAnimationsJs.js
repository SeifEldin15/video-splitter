import React, { useState, useEffect } from 'react';

export const QuickFox1 = ({ style }) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isResetting, setIsResetting] = useState(false);
  const words = ['Hormozi', 'Viral', 'Text'];
  const colors = ['yellow', 'yellow', 'yellow'];

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveIndex((prevIndex) => {
        if (prevIndex === words.length - 1) {
          setIsResetting(true);
          setTimeout(() => {
            setActiveIndex(0);
            setIsResetting(false);
          }, 750);
          return prevIndex;
        }
        return prevIndex + 1;
      });
    }, 750);

    return () => clearInterval(timer);
  }, []);

  return (
    <p className={`p-4`} style={style}>
      {isResetting ? (
        <span>&nbsp;</span>
      ) : (
        words.map((word, index) => (
          <span
            key={index}
            className={`hormozi-viral-word ${index <= activeIndex ? 'active' : ''}`}
            style={{
              color: index === activeIndex ? colors[index] : '',
              transition: 'color 0.5s ease',
            }}
          >
            {word} &nbsp;
          </span>
        ))
      )}
    </p>
  );
};


export const HormoziViralSentence2 = ({ style }) => {
    const [activeIndex, setActiveIndex] = useState(0);
    const [isResetting, setIsResetting] = useState(false);
    const words = ['Hormozi', 'Viral', 'Text'];
    const colors = ['green', 'red', 'blue'];
  
    useEffect(() => {
      const timer = setInterval(() => {
        setActiveIndex((prevIndex) => {
          if (prevIndex === words.length - 1) {
            setIsResetting(true);
            setTimeout(() => {
              setActiveIndex(0);
              setIsResetting(false);
            }, 750); // Reduced from 1000ms to 750ms
            return prevIndex;
          }
          return prevIndex + 1;
        });
      }, 750); // Reduced from 1000ms to 750ms
  
      return () => clearInterval(timer);
    }, []);
  
    return (
      <p className={`p-4 animate-hormoziViral3 `} style={style}>
        {isResetting ? (
          <span>&nbsp;</span>
        ) : (
          words.map((word, index) => (
            <span
              key={index}
              className={`hormozi-viral-word ${index <= activeIndex ? 'active' : ''}`}
              style={{
                color: index === activeIndex ? colors[index] : '',
                transition: 'color 0.5s ease',
              }}
            >
              {word} &nbsp;
            </span>
          ))
        )}
      </p>
    );
  };
  
  
  
export const Wavycolors = ({ style }) => {
    const [activeIndex, setActiveIndex] = useState(0);
    const words = ['Wavy', 'Colors', 'Text'];
    const colors = ['#ff0000', '#00ff00', '#0000ff'];
  
    useEffect(() => {
      const timer = setInterval(() => {
        setActiveIndex((prevIndex) => (prevIndex + 1) % words.length);
      }, 2500); // Increased to 2.5 seconds for a slower transition
  
      return () => clearInterval(timer);
    }, []);
  
    return (
      <p className={`p-4`} style={style}>
        {words.map((word, index) => (
          <span
            key={index}
            style={{
              color: index === activeIndex ? colors[index] : '',
              transition: 'opacity 1s ease, color 1s ease, transform 0.5s ease', // Added transform transition
              transform: index === activeIndex ? 'scale(1.2)' : 'scale(1)',
              position: 'relative',
              display: 'inline-block',
            }}
          >
            {word.split('').map((char, charIndex) => (
              <span
                key={charIndex}
                style={{
                  display: 'inline-block',
                  animation: `waveAnimation 2.5s ease-in-out infinite`, // Increased to 2.5 seconds
                  animationDelay: `${charIndex * 0.1}s`,
                  marginTop: '4px',
                }}
              >
                {char}
              </span>
            ))}
            &nbsp;
          </span>
        ))}
        <style jsx>{`
          @keyframes waveAnimation {
            0%, 100% { transform: translateY(0); }
            50% { transform: translateY(-8px); }
          }
        `}</style>
      </p>
    );
  };
  
export const Quickfox3 = ({ style }) => {
    const [activeIndex, setActiveIndex] = useState(0);
    const [isResetting, setIsResetting] = useState(false);
    const words = ['Quick', 'Brown', 'Fox'];
    const bgcolors = ['white', 'white', 'white'];
    const colors = ['black', 'black', 'black'];
  
    useEffect(() => {
      const timer = setInterval(() => {
        setActiveIndex((prevIndex) => {
          if (prevIndex === words.length - 1) {
            setIsResetting(true);
            setTimeout(() => {
              setActiveIndex(0);
              setIsResetting(false);
            }, 1000);
            return prevIndex;
          }
          return prevIndex + 1;
        });
      }, 1500);
  
      return () => clearInterval(timer);
    }, []);
  
    return (
      <p className={`p-4`} style={style}>
        {isResetting ? (
          <span>&nbsp;</span>
        ) : (
          words.map((word, index) => (
            <span
              key={index}
              className={`inline-block  ${
                index <= activeIndex ? 'opacity-100' : 'opacity-0'
              }`}
              style={{
                backgroundColor: index <= activeIndex ? bgcolors[index] : 'transparent',
                color: index <= activeIndex ? colors[index] : 'transparent',
                padding: '0.25rem 0.5rem',
              }}
            >
              {word}
            </span>
          ))
        )}
      </p>
    );
  };
  
  
export const QuickFox4 = ({ style }) => {
    const [activeIndex, setActiveIndex] = useState(0);
    const [isResetting, setIsResetting] = useState(false);
    const words = ['Hormozi', 'Viral', 'Text'];
    const colors = ['yellow', 'yellow', 'yellow']; // You can adjust these colors as needed
  
    useEffect(() => {
      const timer = setInterval(() => {
        setActiveIndex((prevIndex) => {
          if (prevIndex === words.length - 1) {
            setIsResetting(true);
            setTimeout(() => {
              setActiveIndex(0);
              setIsResetting(false);
            }, 750); // Reduced from 1000ms to 750ms
            return prevIndex;
          }
          return prevIndex + 1;
        });
      }, 750); // Reduced from 1000ms to 750ms
  
      return () => clearInterval(timer);
    }, []);
  
    return (
      <p className={`p-4 animate-hormoziViral`} style={style}>
        {isResetting ? (
          <span>&nbsp;</span>
        ) : (
          <span
            style={{
              color: colors[activeIndex],
              transition: 'color 0.5s ease',
            }}
          >
            {words[activeIndex]}
          </span>
        )}
      </p>
    );
  };
  
export const GreenToRedPair = ({ style }) => {
    const [activeIndex, setActiveIndex] = useState(0);
    const words = ['Green To', 'Red Pair'];
    const colors = ['#00ff00', '#ff0000']; // Swapped order to match words
  
    useEffect(() => {
      const timer = setInterval(() => {
        setActiveIndex((prevIndex) => (prevIndex + 1) % words.length);
      }, 2500);
  
      return () => clearInterval(timer);
    }, []);
  
    return (
      <p className={`p-4`} style={style}>
        {words.map((word, index) => (
          <span
            key={index}
            style={{
              color: index === activeIndex ? colors[index] : '',
              transition: 'opacity 1s ease, color 1s ease, transform 0.5s ease, text-shadow 1s ease',
              transform: index === activeIndex ? 'scale(1.2)' : 'scale(1)',
              position: 'relative',
              display: 'inline-block',
              textShadow: index === activeIndex ? `0 0 10px ${colors[index]}` : 'none',
            }}
          >
            {word.split('').map((char, charIndex) => (
              <span
                key={charIndex}
                style={{
                  display: 'inline-block',
                  animationDelay: `${charIndex * 0.1}s`,
                  marginTop: '4px',
                }}
              >
                {char}
              </span>
            ))}
            &nbsp;
          </span>
        ))}
      </p>
    );
  };
  
export const GreenToRed  = ({ style }) => {
    const [activeIndex, setActiveIndex] = useState(0);
    const words = ['Green ', ' Red'];
    const colors = ['#00ff00', '#ff0000']; // Swapped order to match words
  
    useEffect(() => {
      const timer = setInterval(() => {
        setActiveIndex((prevIndex) => (prevIndex + 1) % words.length);
      }, 2500);
  
      return () => clearInterval(timer);
    }, []);
  
    return (
      <p className={`p-4`} style={style}>
        {words.map((word, index) => (
          <span
            key={index}
            style={{
              color: index === activeIndex ? colors[index] : '',
              transition: 'opacity 1s ease, color 1s ease, transform 0.5s ease, text-shadow 1s ease',
              transform: index === activeIndex ? 'scale(1.2)' : 'scale(1)',
              position: 'relative',
              display: 'inline-block',
              textShadow: index === activeIndex ? `0 0 10px ${colors[index]}` : 'none',
            }}
          >
            {word.split('').map((char, charIndex) => (
              <span
                key={charIndex}
                style={{
                  display: 'inline-block',
                  animationDelay: `${charIndex * 0.1}s`,
                  marginTop: '4px',
                }}
              >
                {char}
              </span>
            ))}
            &nbsp;
          </span>
        ))}
                  &nbsp;
  
      </p>
    );
  };
  
export const Girlboss = ({ style }) => {
    const [activeIndex, setActiveIndex] = useState(0);
    const [isResetting, setIsResetting] = useState(false);
    const words = ['Girl', 'Boss'];
  
    useEffect(() => {
      const timer = setInterval(() => {
        setActiveIndex((prevIndex) => {
          if (prevIndex === words.length - 1) {
            setIsResetting(true);
            setTimeout(() => {
              setActiveIndex(0);
              setIsResetting(false);
            }, 1000);
            return prevIndex;
          }
          return prevIndex + 1;
        });
      }, 3750); // Match this with the CSS animation duration
  
      return () => clearInterval(timer);
    }, [words.length]);
  
    return (
      <p className="animate-girlboss " style={style}>
        {isResetting ? (
          <span>&nbsp;</span>
        ) : (
          words.map((word, index) => (
            <span
              key={index}
              className={`girlboss-word ${index === activeIndex ? 'active' : ''}`}
            >
              {word}&nbsp;
            </span>
          ))
        )}
      </p>
    );
  };

  
export const ImanAds = ({ style }) => {
    const [displayText, setDisplayText] = useState('Sample');
    const [textOpacity, setTextOpacity] = useState(0.5);
  
    useEffect(() => {
      const cycleText = () => {
        if (displayText === 'Sample') {
          setDisplayText('Subtitle');
          setTimeout(() => {
            setDisplayText('Subtitle Text');
            setTextOpacity(0.5);
            setTimeout(() => setTextOpacity(1), 650);
          }, 700);
        } else {
          setDisplayText('Sample');
        }
      };
  
      const timer = setInterval(cycleText, 2000);
      return () => clearInterval(timer);
    }, [displayText]);
  
    return (
      <div className="" style={style}>
        <p className="	" style={style}>
          {displayText.split(' ').map((word, index) => (
            <span
              key={index}
              style={{
                opacity: word === 'Text' ? textOpacity : 1,
              }}
            >
              {word}{' '}
            </span>
          ))}
        </p>
      </div>
    );
  };
  
  
export const HormoziViralText = ({ style }) => {
    const [activeIndex, setActiveIndex] = useState(0);
    const [isResetting, setIsResetting] = useState(false);
    const words = ['Hormozi', 'Viral', 'Text'];
    const colors = ['green', 'red', 'blue'];
  
    useEffect(() => {
      const timer = setInterval(() => {
        setActiveIndex((prevIndex) => {
          if (prevIndex === words.length - 1) {
            setIsResetting(true);
            setTimeout(() => {
              setActiveIndex(0);
              setIsResetting(false);
            }, 750); // Reduced from 1000ms to 750ms
            return prevIndex;
          }
          return prevIndex + 1;
        });
      }, 750); // Reduced from 1000ms to 750ms
  
      return () => clearInterval(timer);
    }, []);
  
    return (
      <p className={`p-4 animate-hormoziViral `} style={style}>
        {isResetting ? (
          <span>&nbsp;</span>
        ) : (
          words.map((word, index) => (
            <span
              key={index}
              className={`hormozi-viral-word ${index <= activeIndex ? 'active' : ''}`}
              style={{
                color: index === activeIndex ? colors[index] : '',
                transition: 'color 0.5s ease',
              }}
            >
              {word} &nbsp;
            </span>
          ))
        )}
      </p>
    );
  };
  export const HormoziViralWord = ({ style }) => {
    const [activeIndex, setActiveIndex] = useState(0);
    const [isResetting, setIsResetting] = useState(false);
    const words = ['Hormozi', 'Viral', 'Text'];
    const colors = ['red', 'green', 'blue']; // You can adjust these colors as needed
  
    useEffect(() => {
      const timer = setInterval(() => {
        setActiveIndex((prevIndex) => {
          if (prevIndex === words.length - 1) {
            setIsResetting(true);
            setTimeout(() => {
              setActiveIndex(0);
              setIsResetting(false);
            }, 750); // Reduced from 1000ms to 750ms
            return prevIndex;
          }
          return prevIndex + 1;
        });
      }, 750); // Reduced from 1000ms to 750ms
  
      return () => clearInterval(timer);
    }, []);
  
    return (
      <p className={`p-4 animate-hormoziViral`} style={style}>
        {isResetting ? (
          <span>&nbsp;</span>
        ) : (
          <span
            style={{
              color: colors[activeIndex],
              transition: 'color 0.5s ease',
            }}
          >
            {words[activeIndex]}
          </span>
        )}
      </p>
    );
  };
  