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
  film('Panda lamp','the-bear-necessities','Interactive panda lamp'),
  film('Interactive bookshelf','booked-for-life','Interactive bookshelf'),
  film('Potterhead quiz','wands-and-witts','Motion poster'),
  {title:'Pixel Palette Society',category:'Poster',thumb:'no-take-two',src:image('ui/no-take-two')},
  film('Making coffee','brew-or-die','Film, 2025'),
  film('Bicycle ride','footage-02','Film, 2023'),
  film('Cinematic frames','footage-03','Film, 2023'),
  ...photos.map(([title,thumb,year])=>({title,thumb,category:'Photography, '+year,src:image('photos/'+thumb)}))
];
const preview = item => assets+'thumbs/'+item.thumb+'.webp';
export {projects,preview,image};
