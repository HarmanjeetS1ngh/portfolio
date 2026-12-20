import React, {useRef,useEffect} from 'react';
import {createHarman} from './harman.js';

export default function Harman3D({theme='dark',onReady,onError,style,...props}){
  const canvas=useRef(null),api=useRef(null),current=useRef({theme,onReady});
  useEffect(()=>{
    current.current={theme,onReady};
    api.current?.setTheme(theme);
  },[theme,onReady]);
  useEffect(()=>{
    const controller=new AbortController();
    let cleanup;
    createHarman(canvas.current,{signal:controller.signal,theme:current.current.theme}).then(scene=>{
      if(controller.signal.aborted){scene.dispose();return;}
      api.current=scene;
      scene.setTheme(current.current.theme);
      cleanup=current.current.onReady?.(scene);
    }).catch(e=>{if(!controller.signal.aborted){console.error(e);onError?.(e)}});
    return ()=>{
      controller.abort();
      if(typeof cleanup==='function')cleanup();
      api.current?.dispose();
      api.current=null;
    };
  },[]);
  return <canvas aria-label="Harman" role="img" {...props} ref={canvas}
    style={{display:'block',width:'100%',height:'auto',aspectRatio:'3 / 1',...style}} />;
}
