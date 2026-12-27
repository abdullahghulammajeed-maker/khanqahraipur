import { branches } from '../../lib/archive.mjs';

function Branches({
  nodes
}) {
  return <ul>
    {Array.from(nodes, ([name, children]) => <li key={name}>
      {children.size ? <details open><summary>{name}</summary><Branches nodes={children} /></details> : <span>{name}</span>}
    </li>)}
  </ul>;
}

export default function Lineage({
  item,
  lang,
  t
}) {
  return <div className="tree">
    <strong>{item.root}</strong>
    {item.paths?.length > 0 && <Branches nodes={branches(item.paths)} />}
    {item.layers?.map((nodes, n) => <details open key={n}>
      <summary lang={lang}>{t.level} {n + 1}</summary>
      <div>{nodes.map((node, i) => <span key={i}>{node}</span>)}</div>
    </details>)}
  </div>;
}
