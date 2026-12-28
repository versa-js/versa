export * from './BEM'
export * from './Component'

import { BEM } from './BEM'
import { Component } from './Component'
import { eventHandler } from './EventHandler'

export const event = eventHandler


export const start = () => {
  const installComponents = () => {
    const targets = Array.from(document.querySelectorAll('[data-component]:not([data-versa-installed])')) as HTMLElement[];

    targets.forEach(base => {
      const component = base.dataset['component'];
      if(!component) return;
      import(component.concat('.js'))
        .then(module => {
          const componentDef:Component = module.default;
          componentDef.install?.(new BEM(base, componentDef.name));
          base.setAttribute('data-versa-installed', 'true');

          for(let element in componentDef.element){
            for(let event in componentDef.element[element]){
              eventHandler.addEvent(event);
            }
          }

          for(let global in componentDef.global){
            eventHandler.addEvent(global);
          }
        })
    });
  }

  const componentObserver:MutationCallback = (mutations) => {
    let added = false;

    for( let mutation of mutations ){
      if (mutation.type !== 'childList') continue;
      
      if( mutation.addedNodes.length ) added = true;

      if( mutation.removedNodes.length ){
        for( let removed of mutation.removedNodes ){
          if( !(removed instanceof HTMLElement) ) continue;
          if( !removed.dataset['component'] ) continue;

          import( removed.dataset['component'].concat('.js') ).then(module => {
            const componentDef = module.default as Component;
            componentDef.remove?.(new BEM(removed))
          })
        }
      }
    }

    if (added) installComponents();
  }

  const mutationObserver = new MutationObserver( componentObserver );
  mutationObserver.observe(document.body, { childList: true, subtree: true });
  setTimeout(installComponents);
}