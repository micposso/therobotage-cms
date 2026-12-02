import RobotTypeIcon from '../../policy/RobotTypeIcon'
import policy from '../../policy/policy.module.css'
import type { PolicyRobotType } from '@/lib/robotPolicy'
import styles from './challenge.module.css'

const icons: Record<string, PolicyRobotType> = {
  Humanoid: 'sensor_equipped',
  'Sidewalk delivery robot': 'delivery',
  'Social robot': 'companion',
  'Drone swarm': 'aerial',
  'Home service robot': 'sensor_equipped',
  'Event drones': 'aerial',
  'Automated road vehicle': 'autonomous_vehicle',
  'Companion robot': 'companion',
  'Industrial robot arm': 'industrial',
  'Conversational service robot': 'companion',
  'Robotic pool cleaner': 'mobile',
}

export default function ChallengeRobotType({ robot }: { robot: string }) {
  return (
    <span className={styles.robotType}>
      <span className={policy.robotIcon}><RobotTypeIcon type={icons[robot] ?? 'sensor_equipped'} /></span>
      {robot}
    </span>
  )
}
