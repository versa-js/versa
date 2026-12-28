import { BEM } from './BEM.js'
import { Component } from './Component.js';

export class EventHandler {
  mutationObserver = null
  events:Array<string> = []
  external:{[ḱey:string]: CallableFunction[]} = {}

  on(event:string, callback:CallableFunction){
    this.external[event] = this.external[event] || [];
    this.external[event].push(callback)
  }

  off(event:string, callback:CallableFunction){
    if(!this.external[event]) return;

    const index = this.external[event].indexOf(callback);
    if( index == -1)return;

    this.external[event].splice(index,1)
  }

  emit(type:string, payload?:any){
    const event = new Event(type) as Event & {payload:any};
    event.payload = payload
    window.dispatchEvent(event);
  }

  addEvent(event:string) {
    if( this.events.indexOf(event) != -1 ) return;

    window.addEventListener(event, event => this.handleEvent(event), true);
    this.events.push(event);
  }

  handleEvent(event:Event) {
    const target = event.target as HTMLElement | Window;

    if(!target) return;
    (target === window) ? this.handleGlobalEvent(event) : this.handleComponentEvent(event);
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
        if(!component.global[event.type]) return;
        component.global[event.type].call( component, new BEM(base, component.name), (event as Event & {payload:any}).payload);
      })
    }

    if(!this.external[event.type]) return;
    this.external[event.type].forEach(callback => callback((event as Event & {payload:any}).payload))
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
          if(!component.element) return;
          if(!component.element[item.element]) return;
          if(!component.element[item.element][event.type]) return;
          component.element[item.element][event.type].call(
            component,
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