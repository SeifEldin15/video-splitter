import React from 'react';
import { useCurrentFrame, useVideoConfig } from 'remotion';

const COLORS = ['green', 'red', 'yellow'];
const QuickfoxCOLORS = ['rgb(255, 143, 236)', 'white'];
const COLORSREDGREEN = ['green', 'red'];
const COLORS2 = ['green', 'red', 'yellow', 'white'];


export const HormoziViralSentence = ({ style, subtitles = [], groupColor = 'white' }) => {
    const frame = useCurrentFrame();
    const { fps } = useVideoConfig();
  
    return (
      <div className={`p-4 flex flex-col`} style={style}>
        {subtitles.map((subtitle, index) => {
          const words = subtitle.text.split(' ');
          const subtitleDuration = subtitle.end - subtitle.start;
          const wordsPerSecond = words.length / subtitleDuration;
          const startFrame = subtitle.start * fps;
  
          return (
            <p key={index} className="" style={{ margin: '5px 0' }}>
              {words.map((word, wordIndex) => {
                const wordStartFrame =
                  startFrame + (wordIndex / wordsPerSecond) * fps;
                const wordEndFrame =
                  startFrame + ((wordIndex + 1) / wordsPerSecond) * fps;
                const isVisible = frame >= wordStartFrame ;
                const isVisibleColor = frame >= wordStartFrame && frame < wordEndFrame;
  
                return (
                  <span
                    key={wordIndex}
                    className=""
                    style={{
                      color: isVisibleColor
                      ? COLORS[wordIndex % COLORS.length]
                      : 'white',
                      display: 'inline-block',
                      margin: '0 4px',
                      opacity: isVisible ? 1 : 0,
                      transform: isVisible ? 'translateY(0)' : 'translateY(20px)',
                      transition: 'opacity 0.3s, transform 0.3s',
                    }}
                  >
                    {word}
                  </span>
                );
              })}
            </p>
          );
        })}
      </div>
    );
  };
  
  
  
  export const Girlboss = ({ style, subtitles = [], groupColor = 'white' }) => {
    const frame = useCurrentFrame();
    const { fps } = useVideoConfig();
  
    return (
      <div className={`p-4 flex flex-col`} style={style}>
        {subtitles.map((subtitle, index) => {
          const words = subtitle.text.split(' ');
          const subtitleDuration = subtitle.end - subtitle.start;
          const wordsPerSecond = words.length / subtitleDuration;
          const startFrame = subtitle.start * fps;
  
          return (
            <p key={index} className="" style={{ margin: '5px 0' }}>
              {words.map((word, wordIndex) => {
                const wordStartFrame =
                  startFrame + (wordIndex / wordsPerSecond) * fps;
                const wordEndFrame =
                  startFrame + ((wordIndex + 1) / wordsPerSecond) * fps;
                const isVisible = frame >= wordStartFrame && frame < wordEndFrame;
  
                return (
                  <span
                    key={wordIndex}
                    className=""
                    style={{
                      color: isVisible ? 'rgb(255, 143, 236)' : 'white',
                      display: 'inline-block',
                      margin: '0 4px',
                      // opacity: isVisible ? 1 : 0,
                      transform: isVisible ? 'translateY(0)' : 'translateY(20px)',
                      transition: 'transform 0.3s',
                    }}
                  >
                    {word}
                  </span>
                );
              })}
            </p>
          );
        })}
      </div>
    );
  };
  
   export const HormoziViralSentence2 = ({ style, subtitles = [], groupColor = 'white' }) => {
    const frame = useCurrentFrame();
    const { fps } = useVideoConfig();
  
    return (
      <div className={`p-4 flex flex-col`} style={style}>
        {subtitles.map((subtitle, index) => {
          const words = subtitle.text.split(' ');
          const subtitleDuration = subtitle.end - subtitle.start;
          const wordsPerSecond = words.length / subtitleDuration;
          const startFrame = subtitle.start * fps;
  
          return (
            <p key={index} className="" style={{ margin: '5px 0' }}>
              {words.map((word, wordIndex) => {
                const wordStartFrame =
                  startFrame + (wordIndex / wordsPerSecond) * fps;
                const wordEndFrame =
                  startFrame + ((wordIndex + 1) / wordsPerSecond) * fps;
                const isVisible = frame >= wordStartFrame && frame < wordEndFrame;
  
                return (
                  <span
                    key={wordIndex}
                    className=""
                    style={{
                      display: 'inline-block',
                      margin: '0 4px',
                      color: isVisible
                        ? COLORS[wordIndex % COLORS.length]
                        : 'white',
                      transform: isVisible ? 'translateY(0)' : 'translateY(20px)',
                      transition: 'transform 0.3s',
                    }}
                  >
                    {word}
                  </span>
                );
              })}
            </p>
          );
        })}
      </div>
    );
  };
  
  export const Quickfox = ({ style, subtitles = [], groupColor = 'white' }) => {
    const frame = useCurrentFrame();
    const { fps } = useVideoConfig();
  
    return (
      <div className={`p-4 flex flex-col`} style={style}>
        {subtitles.map((subtitle, index) => {
          const words = subtitle.text.split(' ');
          const subtitleDuration = subtitle.end - subtitle.start;
          const wordsPerSecond = words.length / subtitleDuration;
          const startFrame = subtitle.start * fps;
  
          return (
            <p key={index} className="" style={{ margin: '5px 0' }}>
              {words.map((word, wordIndex) => {
                const wordStartFrame =
                  startFrame + (wordIndex / wordsPerSecond) * fps;
                const wordEndFrame =
                  startFrame + ((wordIndex + 1) / wordsPerSecond) * fps;
                const isVisible = frame >= wordStartFrame && frame < wordEndFrame;
  
                return (
                  <span
                    key={wordIndex}
                    className=""
                    style={{
                      color: isVisible ? 'yellow' : 'white',
                      display: 'inline-block',
                      margin: '0 4px',
                      // opacity: isVisible ? 1 : 0,
                      transform: isVisible ? 'translateY(0)' : 'translateY(20px)',
                      transition: 'transform 0.3s',
                    }}
                  >
                    {word}
                  </span>
                );
              })}
            </p>
          );
        })}
      </div>
    );
  };
  
  
  
  export const Quickfox4 = ({ style, subtitles = [], groupColor = 'white' }) => {
    const frame = useCurrentFrame();
    const { fps } = useVideoConfig();
  
    return (
      <div className={`p-4 flex flex-col`} style={style}>
        {subtitles.map((subtitle, index) => {
          const words = subtitle.text.split(' ');
          const subtitleDuration = subtitle.end - subtitle.start;
          const wordsPerSecond = words.length / subtitleDuration;
          const startFrame = subtitle.start * fps;
  
          return (
            <p key={index} className="" style={{ margin: '5px 0' }}>
              {words.map((word, wordIndex) => {
                const wordStartFrame =
                  startFrame + (wordIndex / wordsPerSecond) * fps;
                const wordEndFrame =
                  startFrame + ((wordIndex + 1) / wordsPerSecond) * fps;
                const isVisible = frame >= wordStartFrame && frame < wordEndFrame;
                // console.log("wordsdsdadasdasdsa", isVisible);
  
                return (
                  <span
                    key={wordIndex}
                    className=""
                    style={{
                      // Use COLORS array to color each word
                      display: 'inline-block',
                      margin: '0 4px',
                      // color: isVisible ? 'yellow' : 'white',
                      // color: isVisible ? 'white' : COLORS[wordIndex % COLORS.length],
                      // color: isVisible ?   COLORS[wordIndex % COLORS.length] : 'white',
                      display: isVisible ? 'flex' : 'none',
                      color:   'yellow' ,
                      transform: isVisible ? 'translateY(0)' : 'translateY(20px)',
                      transition: 'opacity 0.3s, transform 0.3s',
                    }}
                  >
                    {word}
                  </span>
                );
              })}
            </p>
          );
        })}
      </div>
    );
  };
  export const Quickfox3 = ({ style, subtitles = [], groupColor = 'white' }) => {
    const frame = useCurrentFrame();
    const { fps } = useVideoConfig();
  
    return (
      <div className={`p-4 flex flex-col`} style={style}>
        {subtitles.map((subtitle, index) => {
          const words = subtitle.text.split(' ');
          const subtitleDuration = subtitle.end - subtitle.start;
          const wordsPerSecond = words.length / subtitleDuration;
          const startFrame = subtitle.start * fps;
  
          return (
            <p key={index} className="" style={{ margin: '5px 0' }}>
              {words.map((word, wordIndex) => {
                const wordStartFrame =
                  startFrame + (wordIndex / wordsPerSecond) * fps;
                const wordEndFrame =
                  startFrame + ((wordIndex + 1) / wordsPerSecond) * fps;
                const isVisible = frame >= wordStartFrame && frame < wordEndFrame;
  
                return (
                  <span
                    key={wordIndex}
                    className=""
                    style={{
                      color: isVisible ? 'black' : 'white',
                      backgroundColor: isVisible ? 'white' : 'transparent',
                      display: 'inline-block',
                      margin: '0 4px',
                      padding: '25px',
                      margin: '5px',
                      transform: isVisible ? 'translateY(0)' : 'translateY(20px)',
                      transition: 'transform 0.3s',
                    }}
                  >
                    {word}
                  </span>
                );
              })}
            </p>
          );
        })}
      </div>
    );
  };
  export const GreenToRed = ({ style, subtitles = [], groupColor = 'white' }) => {
    const frame = useCurrentFrame();
    const { fps } = useVideoConfig();
  
    return (
      <div className={`p-4 flex flex-col`} style={style}>
        {subtitles.map((subtitle, index) => {
          // Split the text into pairs of words
          const wordPairs = subtitle.text.match(/(\S+\s+\S+|\S+)\s*/g) || [];
          const subtitleDuration = subtitle.end - subtitle.start;
          const pairsPerSecond = wordPairs.length / subtitleDuration;
          const startFrame = subtitle.start * fps;
  
          return (
            <p key={index} className="" style={{ margin: '5px 0' }}>
              {wordPairs.map((pair, pairIndex) => {
                const pairStartFrame =
                  startFrame + (pairIndex / pairsPerSecond) * fps;
                const pairEndFrame =
                  startFrame + ((pairIndex + 1) / pairsPerSecond) * fps;
                const isVisible = frame >= pairStartFrame && frame < pairEndFrame;
  
                return (
                  <span
                    key={pairIndex}
                    className=""
                    style={{
                      color: isVisible ? COLORSREDGREEN[pairIndex % COLORSREDGREEN.length] : 'white',
                      backgroundColor: 'transparent',
                      display: 'inline-block',
                      margin: '0 4px',
                      padding: '25px',
                      transform: isVisible ? 'scale(1.1)' : 'scale(1)',
                      transition: 'transform 0.3s',
                    }}
                  >
                    {pair}
                  </span>
                );
              })}
            </p>
          );
        })}
      </div>
    );
  };
  export const GreenToRedPair = ({ style, subtitles = [], groupColor = 'white' }) => {
    const frame = useCurrentFrame();
    const { fps } = useVideoConfig();
  
    // Helper function to get text shadow based on color
    const getTextShadow = (color) => {
      const shadowColor = color.toLowerCase().includes('red') ? 'red' : 'green';
      return `0 0 10px ${shadowColor}, 0 0 20px ${shadowColor}, 0 0 30px ${shadowColor}`;
    };
  
    return (
      <div className={`p-4 flex flex-col`} style={style}>
        {subtitles.map((subtitle, index) => {
          // Split the text into pairs of words
          const wordPairs = subtitle.text.match(/(\S+\s+\S+|\S+)\s*/g) || [];
          const subtitleDuration = subtitle.end - subtitle.start;
          const pairsPerSecond = wordPairs.length / subtitleDuration;
          const startFrame = subtitle.start * fps;
  
          return (
            <div key={index} className="flex flex-col" style={{ margin: '5px 0' }}>
              {wordPairs.map((pair, pairIndex) => {
                const pairStartFrame =
                  startFrame + (pairIndex / pairsPerSecond) * fps;
                const pairEndFrame =
                  startFrame + ((pairIndex + 1) / pairsPerSecond) * fps;
                const isVisible = frame >= pairStartFrame && frame < pairEndFrame;
                const color = isVisible ? COLORSREDGREEN[pairIndex % COLORSREDGREEN.length] : 'white';
  
                return (
                  <span
                    key={pairIndex}
                    className=""
                    style={{
                      color: color,
                      backgroundColor: 'transparent',
                      display: 'block',
                      margin: '4px 0',
                      padding: '25px',
                      transform: isVisible ? 'scale(1)' : 'scale(1.1)',
                      transition: 'transform 0.3s, text-shadow 0.3s',
                      textShadow: isVisible ? getTextShadow(color) : 'none',
                    }}
                  >
                    {pair}
                  </span>
                );
              })}
            </div>
          );
        })}
      </div>
    );
  };
  export const TrendingAli = ({ style, subtitles = [], groupColor = 'white' }) => {
    const frame = useCurrentFrame();
    const { fps } = useVideoConfig();
  
    return (
      <div className={`p-4 flex flex-col`} style={style}>
        {subtitles.map((subtitle, index) => {
          const words = subtitle.text.split(' ');
          const subtitleDuration = subtitle.end - subtitle.start;
          const wordsPerSecond = words.length / subtitleDuration;
          const startFrame = subtitle.start * fps;
  
          return (
            <p key={index} className="" style={{ margin: '5px 0' }}>
              {words.map((word, wordIndex) => {
                const wordStartFrame =
                  startFrame + (wordIndex / wordsPerSecond) * fps;
                const isVisible = frame >= wordStartFrame;
  
                return (
                  <span
                    key={wordIndex}
                    className=""
                    style={{
                      color: isVisible ? 'black' : 'white',
                      backgroundColor: 'white',
                      display: 'inline-block',
                      marginLeft: '-4px',
                      padding: '25px',
                      opacity: isVisible ? 1 : 0,
                      transform: isVisible ? 'translateY(0)' : 'translateY(20px)',
                    }}
                  >
                    {word}
                  </span>
                );
              })}
            </p>
          );
        })}
      </div>
    );
  };
  
  export const HormoziViralWord = ({ style, subtitles = [], groupColor = 'white' }) => {
    const frame = useCurrentFrame();
    const { fps } = useVideoConfig();
  
    return (
      <div className={`p-4 flex flex-col`} style={style}>
        {subtitles.map((subtitle, index) => {
          const words = subtitle.text.split(' ');
          const subtitleDuration = subtitle.end - subtitle.start;
          const wordsPerSecond = words.length / subtitleDuration;
          const startFrame = subtitle.start * fps;
  
          return (
            <p key={index} className="" style={{ margin: '5px 0' }}>
              {words.map((word, wordIndex) => {
                const wordStartFrame =
                  startFrame + (wordIndex / wordsPerSecond) * fps;
                const wordEndFrame =
                  startFrame + ((wordIndex + 1) / wordsPerSecond) * fps;
                const isVisible = frame >= wordStartFrame && frame < wordEndFrame;
                // console.log("wordsdsdadasdasdsa", isVisible);
  
                return (
                  <span
                    key={wordIndex}
                    className=""
                    style={{
                      // Use COLORS array to color each word
                      display: 'inline-block',
                      margin: '0 4px',
                      // color: isVisible ? 'yellow' : 'white',
                      // color: isVisible ? 'white' : COLORS[wordIndex % COLORS.length],
                      // color: isVisible ?   COLORS[wordIndex % COLORS.length] : 'white',
                      display: isVisible ? 'flex' : 'none',
                      color: COLORS2[wordIndex % COLORS2.length],
                      transform: isVisible ? 'translateY(0)' : 'translateY(20px)',
                      transition: 'opacity 0.3s, transform 0.3s',
                    }}
                  >
                    {word}
                  </span>
                );
              })}
            </p>
          );
        })}
      </div>
    );
  };
  export const Wavycolors = ({ style, subtitles = [], groupColor = 'white' }) => {
    const frame = useCurrentFrame();
    const { fps } = useVideoConfig();
  
    const splitTextIntoChars = (text) => {
      return text.split(' ').map((word, wordIndex) => (
        <span key={`word-${wordIndex}`} style={{ display: 'inline-block', marginRight: '0.25em' }}>
          {word.split('').map((char, charIndex) => (
            <span key={`char-${wordIndex}-${charIndex}`} style={{ display: 'inline-block' }}>
              {char}
            </span>
          ))}
        </span>
      ));
    };
  
  
  
    return (
      <div className={`p-4 flex flex-col`} style={style}>
        {subtitles.map((subtitle, index) => {
          const startFrame = subtitle.start * fps;
          const endFrame = subtitle.end * fps;
  
          const isVisible = frame >= startFrame && frame < endFrame;
          const isExiting = frame >= endFrame * 0.9;
          const isEntering = frame >= startFrame * 0.1;
  
          return (
            <p 
              key={index} 
              style={{ margin: '5px 0', display: isVisible ? 'block' : 'none' }}
              className={
                isExiting ? 'animate-wave-mix' : 
                isEntering ? 'animate-wave-mix' : 
                'default-class'
              }
            >
              <span
                className="char-wave"
                style={{
                  color: groupColor,
                  transform: isVisible ? 'translateY(0)' : 'translateY(20px)',
                  transition: 'opacity 0.3s, transform 0.3s',
                }}
              >
                {splitTextIntoChars(subtitle.text)}
              </span>
            </p>
          );
        })}
      </div>
    );
  };