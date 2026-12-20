import {useRef,useState} from 'react';
import {AnimatePresence,motion,useReducedMotion} from 'framer-motion';
import {Back} from './LabMenu.jsx';
import useLabStrip from './useLabStrip.js';
import sizes from './labSizes.json';
import photos from './labPhotos.json';

const assets = '/gurdaspur/assets/';
const image = path => assets+'images/'+path+'.webp';
const board = (title, folder, thumb, names) => ({
  title, folder, thumb, screens:names.split(' '), category:'UI design'
});
const film = (title, thumb, category, link) => ({title, thumb, category, video:assets+'video/'+thumb, link});
const projects = [
  board('CipherSchools','cipher','cover-catalog','before-catalog catalog before-player next guest signin consent success signed enrolled stay complete mobile-catalog mobile-player'),
  board('Nutrabay','nutrabay','plan','experience plan adjust time notification lock terms log edit coins reorder finish'),
  {...film('Nova Design System','nova','UI design','https://www.figma.com/design/0G84TmAVSjcXTtZDE9G9gC/Nova---Design-System?node-id=1-2'),linkLabel:'Figma'},
  film('Timbra','through-the-wire','USB webcam app','https://github.com/HarmanjeetS1ngh/usbcam'),
  film('Quora+','pay-to-know','Subscription redesign'),
  film('Bytewind','bytewind-dashboard','Analytics dashboard'),
  film('The Bear Necessities','the-bear-necessities','Interactive panda lamp'),
  film('Booked for Life','booked-for-life','Interactive bookshelf'),
  film('Wands & Witts','wands-and-witts','Motion poster'),
  {title:'No Take Two',category:'Poster',thumb:'no-take-two',src:image('ui/no-take-two')},
  film('Brew or Die','brew-or-die','Film, 2025'),
  film('Two Wheels, No Alibi','footage-02','Film, 2023'),
  film('No Particular Reason','footage-03','Film, 2023'),
  ...photos.map(([title,thumb,year])=>({title,thumb,category:'Photography, '+year,src:image('photos/'+thumb)}))
];
const count = projects.length;

const number = n => String(n).padStart(2,'0');
const preview = item => assets+'thumbs/'+item.thumb+'.webp';

function Artwork({item, expanded=false}) {
  if(item.screens) return <div className={'lab-board '+item.folder}>
    {item.screens.map(id=><img key={id} src={image(item.folder+'/'+id)} draggable={false}
      alt={item.title+' — '+id.replaceAll('-',' ')} loading={expanded?'lazy':'eager'}/>)}
  </div>;
  return <img draggable={false} src={item.src} alt={item.title}/>;
}

export default function Gallery({back,leave}) {
  const dialog=useRef(null);
  const [expanded,setExpanded]=useState(null);
  function expand(project){
    setExpanded(project);
    dialog.current.showModal();
    dialog.current.scrollTop=0;
  }
  const {strip,index,engine}=useLabStrip(count,dialog);
  const reduced=useReducedMotion();
  const item=projects[index];
  const [w,h]=sizes[item.thumb] || [1,1];
  return <section className="lab-gallery" aria-label="Work gallery"
    onPointerDown={e=>engine.current.start(e)} onPointerMove={e=>engine.current.track(e)}
    onPointerUp={e=>engine.current.end(e)} onPointerCancel={e=>engine.current.end(e)}
    onWheel={e=>engine.current.wheel(e)} onClickCapture={e=>engine.current.click(e)}>
    <div className="lab-tools"><Back onClick={back}>Lab</Back><button onClick={leave}>Portfolio ↗</button></div>
    <div className="lab-stage">
      <div className={'lab-frame '+(item.folder||'')} style={{'--media-ratio':w/h}}>
        <div className="lab-window">
          <AnimatePresence initial={false}>
            <motion.div key={item.title} className="lab-slide"
              initial={{opacity:0,scale:1.015}} animate={{opacity:1,scale:1}} exit={{opacity:0}}
              transition={{duration:reduced?0:.32,ease:[.22,.7,.25,1]}}>
              {item.video ? <video controls={item.thumb==="nova"||item.thumb==="bytewind-dashboard"} autoPlay muted playsInline loop disablePictureInPicture
                poster={preview(item)} aria-label={item.title}>
                <source src={item.video+'.mp4'} type="video/mp4"/><source src={item.video+'.webm'} type="video/webm"/>
              </video> : <button className="lab-art" aria-label={'Expand '+item.title} onClick={()=>expand(item)}>
                <Artwork item={item}/>
              </button>}
            </motion.div>
          </AnimatePresence>
        </div>
        <div className="lab-caption" aria-live="polite">
          <span>{item.title}{item.link && <a href={item.link} target="_blank" rel="noreferrer">{item.linkLabel||'GitHub'} ↗</a>}</span>
          {item.screens ? <button onClick={()=>expand(item)}>{'View '+item.screens.length+' screens'}</button> : <span>{item.category}</span>}
        </div>
      </div>
    </div>
    <div className="lab-count"><b>{number(index+1)}</b> / {number(count)}</div>
    <div className="lab-strip" ref={strip}>
      {projects.map((p,i)=><button key={p.title} onClick={()=>engine.current.select(i)}
        aria-label={p.title} aria-current={index===i?'true':undefined}
        tabIndex={index===i?0:-1} title={p.title}>
        <img draggable={false} src={preview(p)} alt=""/>
      </button>)}
    </div>
    <dialog className="lab-detail" ref={dialog} onClose={()=>setExpanded(null)} aria-label={expanded?.title} data-lenis-prevent="">
      <div><strong>{expanded?.title}</strong><button onClick={()=>dialog.current.close()}>Close ×</button></div>
      {expanded && <Artwork item={expanded} expanded/>}
    </dialog>
  </section>;
}

export {projects,preview,Artwork};
