export const presets = [
  {
    name: 'Default',
    displayName: 'Default',
    wordsPerRow: 6,
    style: {
      fontSize: '28',
      fontWeight: 1000,
      animation: 'Default',
      fontFamily: 'Montserrat',
      color: '#FFFFFF',
      backgroundColor: 'rgba(0, 0, 0, 0)',
      textTransform: 'uppercase',
      textAlign: 'center',
      verticalPosition: 50,
      textShadow: '5px 5px 2px #000000',
      textOutline: 'none',
      textOutlineColor: '#000000',
      textOutlineWidth: 1.4,
      glowIntensity: 1,  // Add this line
    },
  },
 
  
  // {
  //   name: 'Wavycolors',
  //   displayName: 'Wavy colors',
  //   style: {
  //     fontWeight: 400,
  //     verticalPosition: 50,
  //     textAlign: 'center',
  //     animation: 'Wavycolors',
  //     color: '#FFFFFF',
  //     fontFamily: "Bodoni Moda",
  //     backgroundColor: 'rgba(0, 0, 0, 0)',
  //     fontSize: '28',
  //     display: 'flex',
  //     alignItems: 'center',
  //     flexDirection: 'column',
  //     marginTop: '24px',
  //     textTransform: 'none',
  //     textAlign: 'center',
  //     textOutlineColor: '#000000',
  //     fontStyle: 'italic',
  //     textOutline: 'outline',
  //     lineHeight: '1em',
  //     textShadow: '15px 15px 20px #000000',
  //     WebkitTextStroke: '2px rgb(0, 0, 0)',
  //     letterSpacing: '0em',
  //     textOutlineWidth: 0,
  //   },
  // },
  {
    name: 'GreenToRedPair',
    displayName: 'Green To Red Pair',
    wordsPerRow: 4,
    style: {
      fontWeight: '800',
      fontFamily: 'Montserrat Black',
      verticalPosition: 50,
      textAlign: 'center',
      animation: 'GreenToRedPair',
      animation2: 'Shake',
      color: '#FFFFFF',
      textTransform: 'uppercase',
      backgroundColor: 'rgba(0, 0, 0, 0)',
      fontSize: '27',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      textAlign: 'center',
      textOutlineColor: '#000000',
      textOutline: 'outline',
      // glowIntensity: 2,
      lineHeight: '1em',
      textShadow: '5px 5px 10px #000000',
      WebkitTextStroke: '0px rgb(255, 255, 255)',
      letterSpacing: '0em',
      textOutlineWidth: 5,
      shadowStrength:6.5,  // Add initial shadow strength
      alternateColors: ['#11FF21', '#f4310b'],
      alternateShadowColors: ['#0BF431', '#FF2121'],
    },
  },
  
  {
    name: 'Hormozi Viral Sentence',
    displayName: 'Hormozi Viral Sentence',
    wordsPerRow: 4,
    style: {

      fontWeight: '800',
      fontFamily: 'Montserrat Black',
      verticalPosition: 50,
      textAlign: 'center',
      animation: 'HormoziViralSentence',
      backgroundColor: 'rgba(0, 0, 0, 0)',
      fontSize: '28',
      textTransform: 'uppercase',
      textAlign: 'center',
      textOutlineColor: '#000000',
      fontStyle: 'italic',
      textOutline: 'none',
      lineHeight: '1em',
      textShadow: '0px 0px 0px #000000',
      WebkitTextStroke: '0px rgb(0, 0, 0)',
      letterSpacing: '0em',
      textOutlineWidth: 0,
      shadowColor: '#ffffff',
      color: '#ffffff',
      shadowOffsetX: 0,
      shadowOffsetY: 0,
      shadowBlur: 0,  // Adjust this value to control shadow intensity
      shadowStrength: 1,  // Add this line
      alternateColors: ['#11FF21', '#f4310b', '#FFFF00'],  // Default text colors
      alternateShadowColors: ['#11FF21', '#f4310b', '#FFFF00'],  // Default shadow colors (can be different)
    },
  },

  {
    name: 'HormoziViralWord',
    displayName: 'Hormozi Viral Word',
    wordsPerRow: 4,
    style: {

      fontWeight: '800',
      fontFamily: 'Montserrat',
      animation: 'HormoziViralWord',
      verticalPosition: 50,
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      textAlign: 'center',
      textOutline: 'none',
      textOutlineColor: '#000000',
      textOutlineWidth: 0,
      fontFamily: 'Montserrat',
      // backgroundColor: 'rgba(0, 0, 0, 0)',
      fontSize: '28',
      textAlign: 'center',
      fontStyle: 'italic',
      lineHeight: '1em',
      textShadow: '5px 5px 10px #000000',
      // WebkitTextStroke: '1px rgb(255, 255, 255)',
      letterSpacing: '0em',
      color: '#FFFFFF',
      textTransform: 'uppercase',
      shadowStrength: 1,  // Add this line
      alternateColors: ['#30FF30', '#f4310b', '#ffff00'],
      alternateShadowColors:  ['#30FF30', '#f4310b', '#ffff00'],  // Default shadow colors

    },
  },
  {
    name: 'HormoziViralSentence2',
    displayName: 'Hormozi Viral 2',
    wordsPerRow: 4,
    style: {
      fontWeight: '200',
      fontFamily: 'Montserrat',
      animation: 'HormoziViralSentence2',
      animation2: 'none',
      verticalPosition: 50,
      textAlign: 'center',
      color: '#FFFFFF',
      fontSize: '28',
      textAlign: 'center',
      fontStyle: 'italic',
      lineHeight: '1em',
      textShadow: '5px 5px 10px #000000',
      letterSpacing: '0em',
      textOutline: 'none',
      textOutlineColor: '#000000',
      textOutlineWidth: 0,
      textTransform: 'uppercase',

      shadowStrength: 3,  // Controls the intensity of the glow effect
      alternateColors: ['#65FE08', '#F22E19', '#1DE0FE', '#FFFF00'],
      alternateShadowColors: ['#65FE08', '#F22E19', '#1DE0FE', '#FFFF00'],  // Match the text colors
      shadowColor: null,  // If null, uses the text color
      shadowOffsetX: 0,
      shadowOffsetY: 0,
      shadowBlur: 5,  // Adjust this value to control shadow intensity
    },
  },
  {
    name: 'HormoziViralSentence4',
    displayName: 'Hormozi Viral 4',
    wordsPerRow: 8, // Add this property to presets that need specific word counts
    style: {
      fontWeight: 1000,
      verticalPosition: 50,
      textAlign: 'center',
      animation: 'HormoziViralSentence4',
      animation2: 'Shake',
      color: '#FFFFFF',
      fontFamily: 'Montserrat',
      backgroundColor: 'rgba(0, 0, 0, 0)',
      fontSize: '27',
      textTransform: 'none',
      textAlign: 'center',
      textOutlineColor: '#000000',
      textOutline: 'outline',
      lineHeight: '1em',
      textShadow: '5px 5px 10px #000000',
      WebkitTextStroke: '0px rgb(255, 255, 255)',
      letterSpacing: '0em',
      textOutlineWidth: 3,
      alternateColors: ['#65FE08', '#F22E19', '#1DE0FE', '#FFFF00'],
      alternateShadowColors: ['#65FE08', '#F22E19', '#1DE0FE', '#FFFF00'],
      shadowStrength: 1,
    }
  },
  {
    name: 'quickfox',
    displayName: 'Quick Fox',
    wordsPerRow: 4,
    style: {
      fontWeight: 1000,
      verticalPosition: 50,
      color: '#FFFF00',
      textAlign: 'center',
      fontFamily: 'Luckiest Guy',
      // backgroundColor: 'rgba(0, 0, 0, 0)',
      animation: 'quickfox',
      fontSize: '28',
      textAlign: 'center',
      fontStyle: 'italic',
      lineHeight: '1em',
      textShadow: '5px 5px 10px #000000',
      textOutline: 'none',
      WebkitTextStroke: '0px rgb(255, 255, 255)',
      alternateColors: ['#FFFF00', '#FFFF00'],
      letterSpacing: '0em',
      glowIntensity: 1,  // Add this line
    },
  },

  // {
  //   name: 'Quickfox3',
  //   displayName: 'Quick Brown Fox',
  //   style: {
  //     fontWeight: 1000,
  //     verticalPosition: 50,
  //     textAlign: 'center',
  //     fontFamily: 'Montserrat',
  //     // backgroundColor: 'rgba(0, 0, 0, 0)',
  //     animation: 'Quickfox3',
  //     fontSize: '28',
  //     textAlign: 'center',
  //     fontStyle: 'italic',
  //     lineHeight: '1em',
  //     textShadow: '0',
  //     // WebkitTextStroke: '1px rgb(255, 255, 255)',
  //     letterSpacing: '0em',
  //     color: '#FFFFFF',
  //     textOutline: 'outline',           // Added outline property
  //     textOutlineColor: '#000000',      // Added outline color
  //     textOutlineWidth: 5,              // Added outline width to match WebkitTextStroke
  //   },
  // },

  {
    name: 'quickfox4',
    displayName: 'Quick Fox',
    wordsPerRow: 1,
    style: {
      fontWeight: 1000,
      animation: 'quickfox4',
      verticalPosition: 50,
      textAlign: 'center',
      margin: '0 auto',
      width: '100%',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      fontFamily: 'Luckiest Guy',
      backgroundColor: 'rgba(0, 0, 0, 0)',
      fontSize: '28',
      textAlign: 'center',
      fontStyle: 'italic',
      lineHeight: '1em',
      textShadow: '5px 5px 10px #000000',
      WebkitTextStroke: '2px #000000',  
      letterSpacing: '0em',
      color: '#FFFF00',
      textOutline: 'outline',         
      textOutlineColor: '#000000',     
      textOutlineWidth: 5,            
      glowIntensity: 1,
    },
  },
  {
    name: 'alternatingBoldThinAnimation',
    displayName: 'FoucsBoost',
    wordsPerRow: 4, // This preset will show 2 words per row
    style: {
      fontWeight: '200',
      fontFamily: 'Montserrat',
      backgroundColor: 'rgba(0, 0, 0, 0)',
      fontSize: '26',
      animation: 'alternatingBoldThinAnimation',
      verticalPosition: 50,
      color: '#F8E71C',
      textAlign: 'center',
      fontStyle: 'normal',
      lineHeight: '1em',
      textShadow: `
          0 0 51px #F8E71C, 
          0 0 10px #F8E71C  
        `,
        
      textOutlineWidth: 0,
      letterSpacing: '0em',
      textOutline: 'none',           // Added outline property
      glowIntensity: 1,  // Add this line
    },
  },
  // {
  //   name: 'Gentlemen',
  //   displayName: 'Gentlemen',
  //   style: {
  //     fontWeight: 200,
  //     fontFamily: 'sans-serif',
  //     backgroundColor: 'rgba(0, 0, 0, 0)',
  //     fontSize: '28',
  //     verticalPosition: 50,
  //     animation: 'weakGlitch',
  //     color: '#FFFFFF',
  //     WebkitFontSmoothing: 'antialiased',
  //     textAlign: 'center',
  //     fontStyle: 'normal',
  //     lineHeight: '1em',
  //     textShadow: `
  //           0 0 5px #FFFFFF, 
  //           0 0 10px #FFFFFF  
  //         `,
  //     WebkitTextStroke: '1px rgb(255, 255, 255)',
  //     letterSpacing: '0em',

  //     textOutline: 'outline',           // Added outline property
  //     textOutlineColor: '#000000',      // Added outline color
  //     textOutlineWidth: 5,              // Added outline width to match WebkitTextStroke           // Added outline property
  //   },
  // },
  {
    name: 'Girlboss',
    displayName: 'Girlboss',
    wordsPerRow: 4,
    style: {
      fontWeight: '200',
      fontFamily: 'Montserrat',     
      animation: 'Girlboss',
      backgroundColor: 'rgba(0, 0, 0, 0)',
      color: '#FF8FEC',
      fontSize: '28',
      shadowColor: '#FF8FEC',
      verticalPosition: 50,
      textAlign: 'center',
      textTransform: 'none',
      textOutline: 'none',

      lineHeight: '1em',
      letterSpacing: '0em',
      textOutlineColor: '#000000',
      textOutlineWidth: 0,
      glowIntensity: 1,
},
  },

  {
    name: 'quickfox5',
    displayName: 'Fox',
    wordsPerRow: 1,
    style: {
      verticalPosition: 50,
      fontFamily: 'Luckiest Guy',
      fontSize: '28',
      color: '#000000',      animation: 'quickfox5',
      animation2: 'Shake',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      backgroundColor: 'rgba(0, 0, 0, 0)',
      textAlign: 'center',
      textShadow: '5px 5px 2px #000000',
      WebkitTextStroke: '0.8px rgb(255, 255, 255)',
      letterSpacing: '0em',
      textOutline: 'outline',           // Added outline property
      textOutlineColor: '#FFFFFF',      // Added outline color
      textOutlineWidth: 5,              // Added outline width to match WebkitTextStroke
      glowIntensity: 1,  // Add this line
    },
  },
  {
    name: 'ThinToBold',
    displayName: 'ThinToBold',
    wordsPerRow:  4,
    style: {
      fontSize: '28',
      fontWeight: 1000,
      animation: 'ThinToBold',
      animation2: 'Shake',
      fontFamily: 'Erica One',
      color: '#FFFFFF',
      backgroundColor: 'rgba(0, 0, 0, 0)',
      textTransform: 'none',
      textAlign: 'center',
      verticalPosition: 50,
      textShadow: '5px 5px 2px #000000',
      textOutline: 'outline',
      textOutlineColor: '#000000',
      textOutlineWidth: 1.4,
      glowIntensity: 1,  // Add this line
    },
  },
  // // {
  // //   name: 'Neon Glow',
  // //   displayName: 'Neon Glow',
  // //   style: {
  // //     fontSize: '28',
  // //     fontWeight: 200,
  // //     fontFamily: 'Montserrat',
  // //     color: '#FFFFFF',
  // //     backgroundColor: 'rgba(0, 0, 0, 0)',
  // //     animation: 'weakGlitch',
  // //     textTransform: 'uppercase',
  // //     textAlign: 'center',
  // //     verticalPosition: 50,
  // //     glowIntensity: 3,
  // //     // Updated shadow properties to match neon glow effect
  // //     shadowColor: '#FFFFFF',
  // //     shadowBlur: 10,
  // //     shadowOffsetX: 0,
  // //     shadowOffsetY: 0,
  // //     // Additional shadow for stronger glow effect
  // //     textShadow: `
  // //       0 0 5px #FFFFFF, 
  // //       0 0 10px #FFFFFF  
  // //     `,
  // //     textOutline: 'none',
  // //     textOutlineColor: '#000000',
  // //     textOutlineWidth: 0,
  // //   },
  // // },
  // // {
  // //   name: 'PewDiePie',
  // //   displayName: 'PewDiePie',
  // //   wordsPerRow: 'auto',
  // //   style: {
  // //     fontSize: '28',
  // //     fontWeight: 1000,
  // //     animation: 'PewDiePie',
  // //     fontFamily: 'Erica One',
  // //     color: '#FFFFFF',
  // //     backgroundColor: 'rgba(0, 0, 0, 0)',
  // //     textTransform: 'uppercase',
  // //     textAlign: 'center',
  // //     verticalPosition: 50,
  // //     textShadow: '5px 5px 2px #000000',
  // //     textOutline: 'outline',
  // //     textOutlineColor: '#000000',
  // //     textOutlineWidth: 1.4,
  // //     glowIntensity: 1,  // Add this line
  // //     fontSize: '28',
  // //     lineHeight: '1em',
  // //     WebkitTextStroke: '0px rgb(255, 255, 255)',
  // //     letterSpacing: '0em',
  // //   },
  // // },
  // {
  //   name: 'quickfox4shake',
  //   displayName: 'Quick Fox',
  //   wordsPerRow: 1,
  //   style: {
  //     fontWeight: 1000,
  //     verticalPosition: 50,
  //     textAlign: 'center',
  //     fontFamily: 'Luckiest Guy',
  //     // backgroundColor: 'rgba(0, 0, 0, 0)',
  //     animation: 'quickfox4',
  //     animation2: 'Shake',
  //     color: '#FFFF00',
  //     fontSize: '28',
  //     textAlign: 'center',
  //     fontStyle: 'italic',
  //     lineHeight: '1em',
  //     textShadow: '5px 5px 10px #000000',
  //     textOutline: 'none',
  //     WebkitTextStroke: '0px rgb(255, 255, 255)',
  //     letterSpacing: '0em',
  //     color: '#FFFF00',
  //     glowIntensity: 1,  // Add this line
  //   },
  // },
 
  // {
  //   name: 'The Quick Brown Fox 1',
  //   displayName: 'The Quick Brown Fox',
  //   style: {
  //     fontSize: '28',
  //     fontWeight: 1000,
  //     fontFamily: 'Montserrat',
  //     color: '#C12BFF',
  //     backgroundColor: 'rgba(0, 0, 0, 0)',
  //     textTransform: 'uppercase',
  //     animation: 'beat',
  //     verticalPosition: 50,
  //     textAlign: 'center',
  //     lineHeight: '1.076em',
  //     textShadow: '5px 5px 10px #000000',
  //     letterSpacing: '0em',
  //     WebkitTextStroke: '1.8px rgb(255, 255, 255)',
  //     position: 'relative',
  //     transformOrigin: 'center center',
  //     zIndex: 4,
  //     overflowWrap: 'break-word',
  //     textOutline: 'outline',           // Added outline property
  //     textOutlineColor: '#000000',      // Added outline color
  //     textOutlineWidth: 5,              // Added outline width to match WebkitTextStroke
  //     glowIntensity: 1,  // Add this line
  //   },
  // },
  // {
  //   name: 'Fox 2',
  //   displayName: 'Fox',
  //   style: {
  //     color: '#1100FF',
  //     fontFamily: 'Montserrat',
  //     fontSize: '28',
  //     textOutline: 'rgb(133, 175, 255)',
  //     verticalPosition: 50,
  //     fontStyle: 'normal',
  //     textAlign: 'center',
  //     fontWeight: 1000,
  //     textShadow: '5px 5px 2px #000000',
  //     strokeWidth: '7px',
  //     textTransform: 'uppercase',
  //     WebkitTextStroke: '3.5px rgb(133, 175, 255)',
  //     backgroundColor: 'rgba(0, 0, 0, 0)',
  //     textOutline: 'outline',           // Added outline property
  //     textOutlineColor: '#000000',      // Added outline color
  //     textOutlineWidth: 5,              // Added outline width to match WebkitTextStroke
  //     glowIntensity: 1,  // Add this line
  //   },
  // },
  // // {
  // //   name: 'Neon Glow 2',
  // //   displayName: 'Neon Glow 2',
  // //   style: {
  // //     fontSize: '28',
  // //     fontWeight: 1000,
  // //     fontFamily: 'Montserrat',
  // //     color: '#FFFFFF',
  // //     backgroundColor: 'rgba(0, 0, 0, 0)',
  // //     animation: 'weakGlitch',
  // //     textTransform: 'uppercase',
  // //     textAlign: 'center',
  // //     verticalPosition: 50,
  // //     textShadow: `
  // //           0 0 51px #FFFFFF, 
  // //           0 0 50px #FFFFFF  
  // //         `,
  // //     textOutline: 'outline',
  // //     textOutlineColor: '#000000',
  // //     textOutlineWidth: 5,
  // //     glowIntensity: 1,  // Add this line
  // //   },
  // // },
  // {
  //   name: 'Warning',
  //   displayName: 'Warning',
  //   style: {
  //     fontSize: '28',
  //     fontWeight: 1000,
  //     animation: 'weakGlitch',
  //     fontFamily: 'Montserrat',
  //     color: '#F8E71C',
  //     backgroundColor: 'rgba(0, 0, 0, 0)',
  //     textTransform: 'uppercase',
  //     textAlign: 'center',
  //     verticalPosition: 50,
  //     textShadow: `
  //         0 0 5px #F8E71C,  
  //         0 0 10px #F8E71C
  //       `,
  //     textOutline: 'outline',
  //     textOutlineColor: '#000000',
  //     textOutlineWidth: 5,
  //     glowIntensity: 1,  // Add this line
  //   },
  // },
  // // {
  // //   name: 'TrendingAli',
  // //   displayName: 'Trending Ali',
  // //   style: {
  // //     fontFamily: 'sans-serif',
  // //     fontSize: '28',
  // //     animation: 'TrendingAli',
  // //     verticalPosition: 50,
  // //     animation: 'TrendingAli',
  // //     borderRadius: '3px',
  // //     color: '#000000',
  // //     textAlign: 'center',
  // //     fontStyle: 'normal',
  // //     textShadow: `
  // //         0 0 5px #FFFFFF,  
  // //         0 0 10px #FFFFFF
  // //       `,
  // //     textOutlineWidth: 5,
  // //     letterSpacing: '0em',
  // //     glowIntensity: 1,  // Add this line
  // //   },
  // // },
 

  // {
  //   name: 'The Quick Brown Fox 2',
  //   displayName: 'The Quick Brown Fox',
  //   style: {
  //     fontSize: '28',
  //     fontWeight: 1000,
  //     fontFamily: 'Montserrat',
  //     color: '#8EFFD4',
  //     backgroundColor: 'rgba(0, 0, 0, 0)',
  //     textTransform: 'uppercase',
  //     textAlign: 'center',
  //     verticalPosition: 50,
  //     textShadow: '5px 5px 2px #000000',
  //     WebkitTextStroke: '2.2px rgb(0, 0, 0)',
  //     position: 'relative',
  //     transformOrigin: 'center center',
  //     zIndex: 4,
  //     overflowWrap: 'break-word',
  //     textOutline: 'outline',           // Added outline property
  //     textOutlineColor: '#000000',      // Added outline color
  //     textOutlineWidth: 5,              // Added outline width to match WebkitTextStroke
  //     glowIntensity: 1,  // Add this line
  //   },
  // },
  // {
  //   name: 'The Quick 3',
  //   displayName: 'The Quick',
  //   style: {
  //     fontSize: '28',
  //     fontWeight: 1000,
  //     fontFamily: 'Montserrat',
  //     color: '#FF0000',
  //     backgroundColor: 'rgba(0, 0, 0, 0)',
  //     fontStyle: 'italic',
  //     textTransform: 'uppercase',
  //     textAlign: 'center',
  //     verticalPosition: 50,
  //     textShadow: '5px 5px 10px #000000',
  //     WebkitTextStroke: '1px rgb(255, 255, 255)',
  //     position: 'relative',
  //     transformOrigin: 'center center',
  //     zIndex: 4,
  //     overflowWrap: 'break-word',
  //     textOutline: 'outline',           // Added outline property
  //     textOutlineColor: '#000000',      // Added outline color
  //     textOutlineWidth: 5,              // Added outline width to match WebkitTextStroke
  //     glowIntensity: 1,  // Add this line
  //   },
  // },
  
  // {
  //   name: 'The Quick Brown Fox 3',
  //   displayName: 'The Quick Brown Fox',
  //   style: {
  //     fontWeight: 1000,
  //     fontSize: '28',
  //     fontFamily: 'Montserrat',
  //     verticalPosition: 50,
  //     color: '#2FFB00',
  //     backgroundColor: 'rgba(0, 0, 0, 0)',
  //     textAlign: 'center',
  //     textShadow: '5px 5px 2px #000000',
  //     WebkitTextStroke: '2.4px rgb(0, 0, 0)',
  //     letterSpacing: '0em',
  //     textOutline: 'outline',           // Added outline property
  //     textOutlineColor: '#000000',      // Added outline color
  //     textOutlineWidth: 5,              // Added outline width to match WebkitTextStroke
  //     glowIntensity: 1,  // Add this line
  //   },
  // },
 
  // {
  //   name: 'The Quick Brown Fox 4',
  //   displayName: 'The Quick Brown Fox',
  //   style: {
  //     fontWeight: 1000,
  //     fontSize: '28',
  //     backgroundColor: 'rgba(0, 0, 0, 0)',
  //     fontFamily: 'Montserrat',
  //     color: '#FF7C00',
  //     verticalPosition: 50,
  //     textAlign: 'center',
  //     lineHeight: '1em',
  //     textShadow: '5px 5px 9px #000000',
  //     WebkitTextStroke: '1.3px rgb(0, 0, 0)',
  //     letterSpacing: '0em',
  //     glowIntensity: 1,  // Add this line
  //   },
  // },
  // {
  //   name: 'The Quick Brown Fox 5',
  //   displayName: 'The Quick Brown Fox',
  //   style: {
  //     fontSize: '28',
  //     fontWeight: 1000,
  //     fontFamily: 'Montserrat',
  //     color: '#FFFFFF',
  //     textTransform: 'uppercase',
  //     backgroundColor: 'rgba(0, 0, 0, 0)',
  //     textAlign: 'center',
  //     verticalPosition: 50,
  //     textShadow: '5px 5px 2px #000000',
  //     textOutline: 'outline',
  //     textOutlineColor: '#000000',
  //     textOutlineWidth: 1.4,
  //     glowIntensity: 1,  // Add this line
  //   },
  // },
  // {
  //   name: 'The Quick Brown Fox 6',
  //   displayName: 'The Quick Brown Fox',
  //   style: {
  //     fontWeight: 1000,
  //     fontFamily: 'Montserrat',
  //     animation: 'The Quick Brown Fox 6',
  //     backgroundColor: 'rgba(0, 0, 0, 0)',
  //     fontSize: '28',
  //     verticalPosition: 50,
  //     color: '#FF00B2',
  //     textAlign: 'center',
  //     fontStyle: 'italic',
  //     lineHeight: '1em',
  //     textShadow: '5px 5px 10px #000000',
  //     WebkitTextStroke: '1px rgb(255, 255, 255)',
  //     letterSpacing: '0em',
  //     textOutline: 'outline',           // Added outline property
  //     textOutlineColor: '#000000',      // Added outline color
  //     textOutlineWidth: 5,              // Added outline width to match WebkitTextStroke
  //     glowIntensity: 1,  // Add this line
  //   },
  // },
];

