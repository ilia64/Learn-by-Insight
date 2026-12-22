// Isometric plates drawn in the same coordinate system as the network.
const many = (n,fn) => Array.from({length:n},(_,i)=>fn(i)).join('');
const dot = (x,y,r,fill) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;
const gold='#ffc17b', white='#fff2de', blue='#86beff';
const line = (a,b,c,o=1) => `<path d="M${a}L${b}" stroke="${c}" opacity="${o}"/>`;
function plane(y,i) {
  const shape='M-185 -9 Q-202 0 -185 9 L-16 94 Q0 102 16 94 L185 9 Q202 0 185 -9 L16 -94 Q0 -102 -16 -94Z';
  const p=(a,b)=>[38*(a-b),19*(a+b-4)];
  const color=i===1?gold:blue;
  return `<g transform="translate(280 ${y})">
    <path d="${shape}" transform="translate(0 11)" fill="#112444" stroke="${color}" opacity=".72"/>
    <path d="${shape}" fill="url(#plate${i%2})" stroke="${color}" stroke-width="1.6"/>
    ${many(9,j=>line([-170+19*j,-9-9.5*j],[0+19*j,76-9.5*j],color,.24))}
    ${many(9,j=>line([170-19*j,-9-9.5*j],[0-19*j,76-9.5*j],color,.24))}
    ${many(25,j=>{
      const [x,t]=p(j%5,Math.floor(j/5));
      const hot=(j*7+i)%5<2 || j===12;
      return dot(x,t,hot?17:8,hot?'url(#fire)':'url(#ice)')+dot(x,t,hot?4:2.4,hot?white:blue);
    })}
    ${many(12,j=>line([-160+j*11,26+j*5.5],[-160+j*11,32+j*5.5],color,.85))}
  </g>`;
}
export function tower() {
  const web = y => many(5,i=>many(5,j=>line([128+i*76,y],[128+j*76,y-104],i===j?white:gold,i===j ? .85 : .34)));
  return `<svg class="tower" viewBox="0 0 560 480" role="img" aria-label="Три слоя нейронов. Выходы одного слоя связаны со входами следующего.">
  <defs>
   <linearGradient id="plate0" x2="1" y2="1"><stop stop-color="#478bc6" stop-opacity=".85"/><stop offset=".46" stop-color="#162c55" stop-opacity=".86"/><stop offset="1" stop-color="#5289bf" stop-opacity=".5"/></linearGradient>
   <linearGradient id="plate1" x2="1" y2="1"><stop stop-color="#fe9356" stop-opacity=".8"/><stop offset=".6" stop-color="#5a3540" stop-opacity=".87"/><stop offset="1" stop-color="#e88245" stop-opacity=".62"/></linearGradient>
   ${['fire','ice'].map((id,i)=>`<radialGradient id="${id}"><stop stop-color="${i?blue:gold}"/><stop offset="1" stop-color="${i?'#488fff':'#ff751e'}" stop-opacity="0"/></radialGradient>`).join('')}
  </defs>
  ${many(92,i=>dot((i*97)%540+10,(i*i*31)%438+17,i%3===0?1.4:.75,i%3?blue:gold))}
  <g fill="none" stroke="#7993c7" opacity=".56" stroke-dasharray="3 6">
    <ellipse cx="280" cy="244" rx="271" ry="113" transform="rotate(-27 280 244)"/>
    <ellipse cx="280" cy="244" rx="271" ry="113" transform="rotate(27 280 244)"/>
    <path d="M280 6V473M68 104V363M492 104V363"/>
  </g>
  ${plane(342,0)}${web(342)}${plane(238,1)}${web(238)}${plane(134,2)}
  ${many(5,j=>`<g class="spark" style="animation-delay:-${j*.45}s">${dot(128+76*j,329,15,'url(#fire)')}${dot(128+76*j,329,3,white)}</g>`)}
  ${[[76,83],[494,324],[38,231],[440,56],[368,431]].map(([x,y])=>`<path fill="${gold}" transform="translate(${x} ${y})" d="M0 -10Q0 0 9 0Q0 0 0 10Q0 0 -9 0Q0 0 0 -10"/>`).join('')}
  </svg>`;
}

const illustrations = {
  request:'<path d="M11 19h65v38H42L23 73V57H11Z"/><path d="M51 47h57v33H95v11L80 80H51Z" fill="var(--accent)"/><path d="M23 32h39M23 41h18M63 63h30"/>',
  tokens:many(3,i=>`<g transform="translate(${6+i*37} ${33-i%2*13})"><rect width="32" height="43" rx="6" fill="${i===1?'var(--accent)':'none'}"/><text x="16" y="28" fill="currentColor" text-anchor="middle" stroke="none" font-family="monospace" font-size="18">${['Я','ко','д'][i]}</text></g>`),
  embedding:'<path d="M19 11V83H107M19 83L84 26M68 27L84 26 82 43"/>'+many(8,i=>dot(28+(i*31)%75,20+(i*47)%55,3,'var(--accent)')),
  neuron:'<path d="M14 13V82H106M14 65H57L101 14" stroke-width="4"/><circle cx="57" cy="65" r="8" fill="var(--accent)"/>',
  weights:many(3,i=>`<path d="M${27+i*33} 14v68"/>${dot(27+i*33,[33,62,43][i],10,'var(--accent)')}`),
  layers:many(3,i=>many(2,j=>line([25,18+i*30],[91,32+j*31],'currentColor')))+many(3,i=>dot(25,18+i*30,8,'var(--accent)'))+many(2,j=>dot(91,32+j*31,9,'var(--accent)'))
};
export const art = id => `<svg aria-hidden="true" viewBox="0 0 120 100" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.8">${illustrations[id]}</svg>`;
