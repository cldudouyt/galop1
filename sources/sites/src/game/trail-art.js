import { esc } from "./illustrations.js";
import { course, promptFor } from "./trail-model.js";

export const cone = `<g stroke="#933f20" stroke-width="2.5" stroke-linejoin="round">
  <ellipse cx="0" cy="17" rx="26" ry="6" fill="#723815" opacity=".19" stroke="none"/>
  <rect x="-23" y="10" width="46" height="9" rx="4" fill="#fb7432"/>
  <path d="M-16 13L-5-21Q0-25 5-21L16 13Z" fill="#ff8642"/>
  <path d="M-7-11H7L10-3H-10Z" fill="#fffdf3" stroke="none"/>
  <path d="M-11 0L-5-18" stroke="#ffe2bb" stroke-width="3" stroke-linecap="round"/>
</g>`;
export const trailIcon = `<svg viewBox="-30 -30 60 60" aria-hidden="true">${cone}</svg>`;

function player({body, mane, hoof}) {
  // Viewed from above. The handler walks level with the shoulder on the pony's left.
  return `<g class="trail-pair">
    <g stroke="#412924" stroke-linejoin="round" stroke-linecap="round" stroke-width="2">
      <ellipse cx="1" cy="5" rx="39" ry="14" fill="#935b32" opacity=".23" stroke="none"/>
      <path class="tail" d="M-14 0Q-40-8-46 6Q-36 3-32 6L-16 3Z" fill="${mane}"/>
      <g fill="${hoof}">
        <ellipse class="hoof a" cx="-20" cy="11" rx="7" ry="4"/><ellipse class="hoof b" cx="14" cy="-10" rx="7" ry="4"/>
        <ellipse class="hoof c" cx="-19" cy="-11" rx="7" ry="4"/><ellipse class="hoof d" cx="14" cy="10" rx="7" ry="4"/>
      </g>
      <path d="M-23 0C-23-20-10-19 2-15Q22-17 26-7V7Q22 17 2 15C-10 19-23 20-23 0" fill="${body}"/>
      <path d="M-17-7Q-12-15 1-10" fill="none" stroke="#fff1d2" stroke-width="4" opacity=".46"/>
      <path d="M7 0Q13-13 30-10Q47-9 47 0T30 10Q13 13 7 0" fill="${body}"/>
      <path d="M-5-2Q12 0 19-9L20-14L29-7L25 0L30 7L20 14L18 7Q5 9-5-2Z" fill="${mane}"/>
      <path d="M27-3Q37-1 44-1L44 1L28 3Z" fill="white" stroke="none"/>
      <path d="M41-7Q43 0 41 7" fill="none" stroke="#14b6cb" stroke-width="4"/>
      <circle cx="33" cy="-8" r="1.8"/><circle cx="33" cy="8" r="1.8"/>
      <path d="M41-7Q46-28 25-27" fill="none" stroke="#274446" stroke-width="3.5"/>
      <g transform="translate(11 -35)">
        <ellipse cx="0" cy="3" rx="13" ry="10" fill="#885930" opacity=".28" stroke="none"/>
        <path class="boot a" d="M0-5H11" stroke-width="7"/><path class="boot c" d="M0 5H11" stroke-width="7"/>
        <path d="M0 9L13 8M0-9L5-13" fill="none" stroke="#11685f" stroke-width="8"/>
        <circle cx="14" cy="8" r="3" fill="#ffca99"/>
        <rect x="-8" y="-11" height="22" width="16" rx="8" fill="#18a791"/>
        <path d="M3-6H14V6H3" fill="#163853"/>
        <circle r="10" fill="#304e77" stroke="#203041"/><path d="M-6-4Q-4-7 3-6" fill="none" stroke="#a9d8fa"/>
      </g>
    </g>
  </g>`;
}

function landmark([x,y],i,step) {
  if (i < step) {
    return `<g transform="translate(${x} ${y})"><circle r="17" fill="#047666" stroke="white" stroke-width="3"/><path d="M-8 0L-2 6 8-7" stroke="white" stroke-width="5" fill="none" stroke-linecap="round"/></g>`;
  }
  return `<g transform="translate(${x} ${y})" opacity="${i===step ? 1 : .78}">
    ${i===step ? '<circle class="trail-goal" r="34" fill="#ffcd42" stroke="#fff9dc" stroke-width="6"/>' : ''}
    <g transform="translate(0 11) scale(.8)">${cone}</g>
    <circle r="18" cy="-12" fill="${i===step?'#074f48':'#745536'}" stroke="#fffbee" stroke-width="3"/>
    <text y="-1" text-anchor="middle" fill="white" font-size="31" font-weight="900">${i+1}</text></g>`;
}

export function arena(s, colors) {
  const path = course(s.mirror);
  const [x,y,angle] = path[s.step].from;
  const segments = path.slice(0,-1);
  const tracks = segments.map(({path:d},i)=>`<path d="${d}" fill="none" stroke="${i<s.step?'#087568':i===s.step?'#724522':'#ad835a'}" stroke-linecap="round" stroke-width="${i===s.step?9:6}" stroke-dasharray="${i<s.step?'0':i===s.step?'6 15':'3 16'}" ${i===s.step?'class="active-path"':''}/>`).join("");
  const decor = [[12,40],[544,74],[20,315],[512,337],[244,339],[510,14],[345,19],[15,114]].map(([u,v])=>
    `<g transform="translate(${u} ${v})"><circle r="17" fill="#569946"/><circle cx="-8" cy="-4" r="12" fill="#81b942"/><circle cx="-4" cy="-8" r="4" fill="#fff5bf"/><circle cx="7" cy="4" r="4" fill="#fff0eb"/></g>`).join('');
  return `<svg viewBox="0 0 560 350" class="trail-arena" role="img" aria-label="Carrière vue du dessus. ${esc(promptFor(s).description)}">
    <defs>
      <pattern id="trail-sand" width="56" height="54" patternUnits="userSpaceOnUse">
        <rect width="56" height="54" fill="#f3d9a1"/><path d="M8 16l6-3m29 15 3 2M29 46l5-3" stroke="#d99d57" stroke-width="3" opacity=".4" stroke-linecap="round"/>
        <circle cx="30" cy="11" r="1.5" fill="#bd7938" opacity=".4"/>
      </pattern>
    </defs>
    <rect width="560" height="350" rx="24" fill="#9dcd67"/>
    <rect x="18" y="20" width="524" height="316" rx="25" fill="#729946" stroke="#85542d" stroke-width="7"/>
    <rect x="18" y="16" width="524" height="316" rx="24" fill="url(#trail-sand)" stroke="#fffbec" stroke-width="7"/>
    <rect x="24" y="22" width="512" height="304" rx="18" fill="none" stroke="#b37c4a" stroke-width="4"/>
    ${decor}
    ${segments.map(({path:d})=>`<path d="${d}" stroke="#fff2c8" stroke-linecap="round" stroke-width="56" fill="none"/>`).join('')}
    ${tracks}
    ${segments.map((seg,i)=>landmark(seg.to,i,s.step)).join('')}
    <g transform="translate(${x} ${y}) rotate(${angle})" class="trail-token">${player(colors)}</g>
  </svg>`;
}
