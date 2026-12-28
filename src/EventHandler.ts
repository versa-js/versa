import { BEM } from './BEM.js'
import { Component } from './Component.js';

export class EventHandler {
  mutationObserver = null
  events:Array<string> = []

  addEvent(event:string) {
    if( this.events.indexOf(event) != -1 ) return;

    document.addEventListener(event, event => this.handleEvent(event), true);
    this.events.push(event);
  }

  handleEvent(event:Event) {
    const target = event.target as HTMLElement;
    if(!target) return;
    if (!target.tagName || ['HTML'].indexOf(target.tagName) != -1) return;

    target == document.body ? this.handleGlobalEvent(event) : this.handleComponentEvent(event);
  }

  handleGlobalEvent(event:Event){
    let bases = document.querySelectorAll('[data-component]');

    for( let _base of bases ){
      const base = _base as HTMLElement;
      let name = base.dataset['component'];

      if(!name) return;
      
      import(name.concat('.js')).then(module => {
        const component:Component = module.default;
        if(!component.global) return;
        component.global[event.type].call( null, new BEM(base, component.name), event);
      })
    }
  }

  handleComponentEvent(event:Event){
    const path = event
      .composedPath()
      .map(el => el as HTMLElement);

    path.filter((element) => {
      if(!element.tagName) return false;
      if(element.tagName === 'HTML') return false;
      if(!element.dataset['component']) return false;
      return true;
    })
    .forEach((base) => {
      const module = base.dataset['component'];
      if(!module) return;

      import(module.concat('.js')).then(module => {
        const component:Component = module.default;
        path.map(el => {
          return Array.from(el.classList || [])
            .filter(classname => classname.indexOf(`${component.name}__`) === 0)
            .map(target => ({
              target: el,
              element: target.replace(`${component.name}__`,'')
            }))
        })
        .reduce((r,i) => r.concat(i), [])
        .forEach(item => {
          module.default.element[item.element][event.type].call(
            null,
            new BEM(base, component.name),
            new BEM(item.target, component.name),
            event
          )
        })
      })
    })
  }
}

export const eventHandler = new EventHandler();
export default eventHandler;