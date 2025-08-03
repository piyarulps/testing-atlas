import { getCommunication } from '../communication';

const app = window.location.pathname.split('/')[1];

const element = document.getElementById('spinner');
(element as HTMLImageElement).src = `${window.location.protocol}//${window.location.host}/${app}/resource/spinner.gif`;

window.onload = (): void => {
  const paResMeta = document.querySelector('meta[name=paRes]');
  getCommunication().send('ThreeDSFinished', window.parent, (paResMeta as HTMLMetaElement).content);
};
