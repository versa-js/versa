import { BEM } from "./BEM"

type ElementHandler = { [K in keyof HTMLElementEventMap]?: (base: BEM, element:BEM, event: HTMLElementEventMap[K]) => void } & {[key:string]: (base: BEM, element:BEM, event: any) => void}
type GlobalHandler = { [K in keyof HTMLElementEventMap]?: (base: BEM, event: HTMLElementEventMap[K]) => void } & {[key:string]: (base: BEM, event: any) => void}

export type Component = {
  name:string
  global?:GlobalHandler
  element?:{[key:string]: ElementHandler}
  install?:(base:BEM) => void
  remove?:(base:BEM) => void
}