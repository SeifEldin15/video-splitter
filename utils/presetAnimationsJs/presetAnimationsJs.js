import React, { useState, useEffect } from 'react';

// Common outline properties to add to all span style objects
const defaultOutlineStyle = {
  WebkitTextStroke: '1px #000000',
  textOutline: 'outline',
  textOutlineColor: '#000000',
  textOutlineWidth: 10,
};

// For each component, modify the span style by spreading the defaultOutlineStyle
// Here's an example for QuickFox1:
export const QuickFox1 = ({ style }) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const words = ['Quick', 'Brown', 'Fox'];
  const colors = ['yellow ', 'yellow', 'yellow'];

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveIndex((prevIndex) => (prevIndex + 1) % words.length);
    }, 750);

    return () => clearInterval(timer);
  }, []);

  return (
    <p className={`p-4 animate-hormoziViral`} style={style}>
      {words.map((word, index) => (
        <span
          key={index}
          className={`hormozi-viral-word ${index === activeIndex ? 'active' : ''}`}
          style={{
            color: index === activeIndex ? colors[index] : 'white',
            transition: 'color 0.5s ease',
            opacity: index === activeIndex ? 1 : 0,
            ...defaultOutlineStyle,  // Add this line to each span style
          }}
        >
          {word} &nbsp;
        </span>
      ))}
    </p>
  );
};


export const HormoziViralSentence2 = ({ style }) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const words = ['Quick', 'Brown', 'Fox'];
  const colors = ['#0BF431', '#f4310b', '#FFFF00'];  // Changed 'green' to '#0BF431'

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveIndex((prevIndex) => (prevIndex + 1) % words.length);
    }, 750);

    return () => clearInterval(timer);
  }, []);

  return (
    <p className={`p-4 animate-hormoziViral`} style={style}>
      {words.map((word, index) => (
        <span
          key={index}
          className={`hormozi-viral-word ${index === activeIndex ? 'active' : ''}`}
          style={{
            color: index === activeIndex ? colors[index] : 'white',
            transition: 'color 0.5s ease',
            opacity: index === activeIndex ? 1 : 0,
            ...defaultOutlineStyle,  // Add this line to each span style
          }}
        >
          {word} &nbsp;
        </span>
      ))}
    </p>
  );
};

  
  
export const Wavycolors = ({ style }) => {
    const [activeIndex, setActiveIndex] = useState(0);
    const words = ['Quick', 'Brown', 'Fox'];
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
    

    export const Quickfox3 = () => {
    const words = ['Quick', 'Brown', 'Fox'];
    const [activeWordIndex, setActiveWordIndex] = useState(0);
  
    useEffect(() => {
      const interval = setInterval(() => {
        setActiveWordIndex((prevIndex) => (prevIndex + 1) % words.length);
      }, 1000); // Change word every 1 second
  
      return () => clearInterval(interval);
    }, []);
  
    return (
      <div className="animated-words flex" style={{ padding: '20px', fontSize: '18px' }}>
        {words.map((word, index) => (
          <span
            key={index}
            style={{
              color: index === activeWordIndex ? 'black' : 'white',
              backgroundColor: index === activeWordIndex ? 'white' : 'transparent',
              display: 'inline-block',
              fontFamily: 'Bungee',
              padding: '2px',
              fontWeight: 'bold',
            }}
          >
            {word}
          </span>
        ))}
      </div>
    );
  };


export const QuickFox4 = ({ style }) => {
    const [activeIndex, setActiveIndex] = useState(0);
    const [isResetting, setIsResetting] = useState(false);
    const words = ['Quick', 'Brown', 'Fox'];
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
  
export const quickfox5 = ({ style }) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isResetting, setIsResetting] = useState(false);
  const words = ['Quick', 'Brown', 'Fox'];
  const colors = ['black', 'black', 'black']; // You can adjust these colors as needed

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
    const words = ['The Quick', 'Brown Fox'];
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
    const words = ['Quick', 'Fox'];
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
  const words = ['Quick', 'Fox'];
  const pinkColor = '#FF8FEC'; // Hot pink color

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveIndex((prevIndex) => (prevIndex + 1) % words.length);
    }, 750);

    return () => clearInterval(timer);
  }, []);

  return (
    <p className={`p-4 animate-hormoziViral`} style={style}>
      {words.map((word, index) => (
        <span
          key={index}
          className={`hormozi-viral-word ${index === activeIndex ? 'active' : ''}`}
          style={{
            color: index <= activeIndex ? pinkColor : 'white', // Changed to use <= instead of === for permanent color
            transition: 'color 0.5s ease',
            opacity: index === activeIndex ? 1 : 0,
            ...defaultOutlineStyle,
          }}
        >
          {word} &nbsp;
        </span>
      ))}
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
                opacity: word === 'Fox' ? textOpacity : 1,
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
  const words = ['Quick', 'Brown', 'Fox'];
  const colors = ['#0BF431', '#f4310b', '#FFFF00'];  // Changed 'green' to '#0BF431'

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
    <p className={`p-4  `} style={style}>
      {isResetting ? (
        <span>&nbsp;</span>
      ) : (
        words.map((word, index) => (
          <span
            key={index}
            className={` ${index <= activeIndex ? 'active' : ''}`}
            style={{
              color: index === activeIndex ? colors[index] : '',
              transition: 'color 0.5s ease',
              ...defaultOutlineStyle,  // Add this line to each span style
            }}
          >
            {word} &nbsp;
          </span>
        ))
      )}
    </p>
  );
};

export const HormoziViralSentence4 = ({ style }) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isFirstPair, setIsFirstPair] = useState(true);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const words = [
      ['Alpha', 'Beta'],
      ['Gamma', 'Delta']
  ];
  const colorSets = [
      [
          { color: '#0BF431', glow: '#2BFF51' }, // Green
          { color: '#f4310b', glow: '#ff3333' }  // Red
      ],
      
      [
        { color: '#FFFF00', glow: '#FFFF00' }, // Green
        { color: '#1DE0FE', glow: '#1DE0FE' }  // Red
      ]
  ];

  useEffect(() => {
      const cycleWords = () => {
          // First word appears
          setActiveIndex(0);
          
          // After delay, second word appears
          setTimeout(() => {
              setActiveIndex(1);
          }, 750);

          // After another delay, both words fade
          setTimeout(() => {
              setIsTransitioning(true);
              
              // Switch to next pair
              setTimeout(() => {
                  setIsFirstPair(prev => !prev);
                  setActiveIndex(0);
                  setIsTransitioning(false);
              }, 500);
          }, 1500);
      };

      const timer = setInterval(cycleWords, 2500);
      return () => clearInterval(timer);
  }, []);

  const currentPair = isFirstPair ? 0 : 1;

  return (
      <p className={`p-4`} style={style}>
          {words[currentPair].map((word, index) => (
              <span
                  key={index}
                  style={{
                      color: index === activeIndex ? colorSets[currentPair][index].color : '',
                      transition: 'all 0.5s ease',
                      transform: index === activeIndex ? 'scale(1.2)' : 'scale(1)',
                      position: 'relative',
                      display: 'flex flex-col items-center',
                      textShadow: index === activeIndex ? `0 0 10px ${colorSets[currentPair][index].glow}` : 'none',
                      opacity: isTransitioning ? 0 : 1,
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
};export const HormoziViralWord = ({ style }) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const words = ['Quick', 'Brown', 'Fox'];
  const colors = ['#f4310b', '#0BF431', '#FFFF00'];  // Changed 'green' to '#0BF431'

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveIndex((prevIndex) => (prevIndex + 1) % words.length);
    }, 750);

    return () => clearInterval(timer);
  }, []);

  return (
    <p className={`p-4 animate-hormoziViral`} style={style}>
      {words.map((word, index) => (
        <span
          key={index}
          style={{
            color: index === activeIndex ? colors[index] : 'transparent',
            transition: 'color 0.5s ease',
            position: 'absolute',
            opacity: index === activeIndex ? 1 : 0,
            ...defaultOutlineStyle,  // Add this line to each span style
          }}
        >
          {word}
        </span>
      ))}
    </p>
  );
};
export const TrendingAli = ({ style }) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const words = ['Quick', 'Brown', 'Fox'];
  const colors = ['black', 'black', 'black'];
  const bgcolors = ['white', 'white', 'white'];

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveIndex((prevIndex) => {
        if (prevIndex < words.length - 1) {
          return prevIndex + 1;
        }
        return 0; // Reset to 0 when all words are displayed
      });
    }, 750);

    return () => clearInterval(timer);
  }, []);

  return (
    <p className={`p-4 animate-hormoziViral`} style={style}>
      {words.map((word, index) => (
        <span
          key={index}
          className={`${index <= activeIndex ? 'active' : ''}`}
          style={{
            color: colors[index],
            fontWeight: '200',
            padding: '0.2rem',
            backgroundColor: bgcolors[index],
            opacity: index <= activeIndex ? 1 : 0,
            ...defaultOutlineStyle,  // Add this line to each span style
          }}
        >
          {word}
        </span>
      ))}
    </p>
  );
};




