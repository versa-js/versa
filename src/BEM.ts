
type VersaHTMLElement = HTMLElement & { __versaMetadata: any }

export class BEM{
    node:VersaHTMLElement
    basename:string = 'base'
    base?:HTMLElement

    constructor(node:HTMLElement, basename='', base?:HTMLElement){
        this.node = node as VersaHTMLElement
        this.base = (base)? base : node
        this.basename = basename
    }

    innerHTML(){
        return this.node.innerHTML
    }

    html(html:string){
        this.node.innerHTML = html;
        return this;
    }

    meta(){
        this.node.__versaMetadata = this.node.__versaMetadata || {};
        return this.node.__versaMetadata
    }

    append(element:HTMLElement | string){
        if( element instanceof HTMLElement ){
            this.node.appendChild(element);
            return this;
        }

        let temp = document.createElement('div');
        temp.innerHTML = element;
        for (const el of temp.children) {
            this.node.appendChild(el) 
        }

        return this;
    }

    state(name:string, status:boolean){
        if(!this.node){
            console.warn(`.${this.basename}__${name} not found, cant set ${name} state`)
            return this;
        }

        let classList = this.node.classList
        let className = `is-${name}`

        if(status){
            classList.add(className);
            return this;
        }
        
        classList.remove(className);
        return this;
    }

    is(state:string){
        return this.node.classList.contains(`is-${state}`);
    }

    remove(){
        this.node.remove();
        return this;
    }

    element(name:string, root?:HTMLElement){
        const target = ((root)? this.base : this.node);
        if(!target) return;

        const base = target.querySelector(`.${this.basename}__${name}`) as HTMLElement;
        if(!base) return;

        return new BEM( 
            base,
            this.basename,
            this.base,
        )
    }

    elements(name:string, root?:HTMLElement){
        let items = [];
        const target = ((root)? this.base : this.node);
        if(!target) return [];

        for(let item of target.querySelectorAll(`.${this.basename}__${name}`)){
            items.push(new BEM(item as HTMLElement, this.basename, this.base));
        }

        return items;
    }
}