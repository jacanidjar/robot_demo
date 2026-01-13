import { Canvas } from '@react-three/fiber'
import { OrbitControls, Grid, Environment } from '@react-three/drei'
import RobotArm from './RobotArm'

interface RobotSceneProps {
    joints: number[];
}

export default function RobotScene({ joints }: RobotSceneProps) {
    return (
        <div className="h-full w-full bg-gray-950">
            {/* 
                [EN] 3D Canvas with Lights and Controls 
                [PT] Canvas 3D com Luzes e Controles
            */}
            <Canvas camera={{ position: [4, 4, 4], fov: 45 }}>
                <OrbitControls makeDefault />
                <Environment preset="city" />

                <group position={[0, -0.5, 0]}>
                    <Grid infiniteGrid fadeDistance={30} sectionColor="#4f4f4f" cellColor="#2f2f2f" />
                    {/* 
                        [EN] Robot Arm Model 
                        [PT] Modelo do Braço Robótico
                    */}
                    <RobotArm joints={joints} />
                </group>
            </Canvas>
        </div>
    )
}
