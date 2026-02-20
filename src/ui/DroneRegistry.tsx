import type { SimSnapshot } from '../simulation/config';

interface Props {
  snapshot: SimSnapshot | null;
}

function stringToHue(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }
  return Math.abs(hash % 360);
}

export function DroneRegistry({ snapshot }: Props) {
  if (!snapshot) {
    return (
      <div>
        <div style={{ color: '#aaa', fontSize: 13, letterSpacing: 1, marginBottom: 8 }}>DRONE REGISTRY</div>
        <div style={{ color: '#777', fontSize: 13 }}>No simulation running</div>
      </div>
    );
  }

  const drones = Object.entries(snapshot.drones);
  const deadDrones = Object.entries(snapshot.deadDrones);

  return (
    <div>
      <div style={{ color: '#aaa', fontSize: 13, letterSpacing: 1, marginBottom: 8 }}>
        DRONE REGISTRY ({drones.length})
      </div>

      <div style={{ fontSize: 14 }}>
        {drones.map(([id, drone]) => {
          const hue = stringToHue(id);
          const isHopper = drone.type === 'hopper';
          const color = isHopper ? '#0ff' : `hsl(${hue},100%,60%)`;

          let hungerColor = '#0f0';
          if (drone.hunger <= 0) hungerColor = '#f00';
          else if (drone.hunger <= 20) hungerColor = '#f00';
          else if (drone.hunger <= 50) hungerColor = '#ff0';

          let status = '';
          if (drone.hunger <= 0) status = 'STARVING';
          else if (drone.state === 'carrying') status = 'CARRYING';
          else if (isHopper) status = 'SCOUTING';
          else status = '';

          return (
            <div key={id} style={{ color, marginBottom: 3 }}>
              <span>&gt; [{id}]</span>
              <span style={{ color: hungerColor, marginLeft: 4 }}>
                H:{drone.hunger}%
              </span>
              {status && (
                <span style={{
                  color: status === 'CARRYING' ? '#00ff64' : status === 'STARVING' ? '#f00' : '#0ff',
                  marginLeft: 4,
                  fontWeight: status === 'STARVING' ? 'bold' : 'normal',
                }}>
                  {status === 'STARVING' ? '☠' : ''}{status}
                </span>
              )}
            </div>
          );
        })}

        {deadDrones.length > 0 && (
          <>
            <div style={{ borderTop: '1px solid #600', margin: '6px 0' }} />
            {deadDrones.map(([id, drone]) => (
              <div key={id} style={{ color: '#f00', marginBottom: 3 }}>
                &gt; [{id}] <span style={{ fontWeight: 'bold' }}>☠ DEAD</span>
                <span style={{ color: '#aaa', marginLeft: 4 }}>
                  ({drone.type === 'hopper' ? 'HOPPER' : 'DRONE'})
                </span>
              </div>
            ))}
          </>
        )}
      </div>
    </div>
  );
}
