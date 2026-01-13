import { useRef, useEffect } from 'react'
import { Group } from 'three'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

// [EN] Constants defining physical dimensions
// [PT] Constantes definindo dimensões físicas
const BASE_Height = 0.5
const J1_Height = 0.2
const UPPER_ARM_Length = 1.2
const FORE_ARM_Length = 1.0

interface RobotArmProps {
    // [EN] J1-J6 angles in radians
    // [PT] Ângulos J1-J6 em radianos
    joints: number[];
}

export default function RobotArm({ joints }: RobotArmProps) {
    const j1Ref = useRef<Group>(null)
    const j2Ref = useRef<Group>(null)
    const j3Ref = useRef<Group>(null)
    const j4Ref = useRef<Group>(null)
    const j5Ref = useRef<Group>(null)
    const j6Ref = useRef<Group>(null)

    // Smooth interpolation using lerp in useFrame
    useFrame((state, delta) => {
        const speed = 1.5 * delta
        if (j1Ref.current) j1Ref.current.rotation.y = THREE.MathUtils.lerp(j1Ref.current.rotation.y, joints[0], speed)
        if (j2Ref.current) j2Ref.current.rotation.z = THREE.MathUtils.lerp(j2Ref.current.rotation.z, joints[1], speed)
        if (j3Ref.current) j3Ref.current.rotation.z = THREE.MathUtils.lerp(j3Ref.current.rotation.z, joints[2], speed)
        if (j4Ref.current) j4Ref.current.rotation.x = THREE.MathUtils.lerp(j4Ref.current.rotation.x, joints[3], speed)
        if (j5Ref.current) j5Ref.current.rotation.z = THREE.MathUtils.lerp(j5Ref.current.rotation.z, joints[4], speed)
        if (j6Ref.current) j6Ref.current.rotation.x = THREE.MathUtils.lerp(j6Ref.current.rotation.x, joints[5], speed)
    })

    return (
        <group>
            {/* Environment */}
            <gridHelper args={[10, 10, 0x444444, 0x222222]} position={[0, 0, 0]} />
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]} receiveShadow>
                <planeGeometry args={[10, 10]} />
                <meshStandardMaterial color="#111" />
            </mesh>

            {/* Base Pedestal */}
            <mesh position={[0, BASE_Height / 2, 0]} castShadow receiveShadow>
                <cylinderGeometry args={[0.3, 0.4, BASE_Height, 32]} />
                <meshStandardMaterial color="#333" />
            </mesh>

            {/* JOINT 1 (Rotates around Y) */}
            <group position={[0, BASE_Height, 0]} ref={j1Ref}>
                <mesh position={[0, J1_Height / 2, 0]} castShadow>
                    <cylinderGeometry args={[0.25, 0.25, J1_Height, 32]} />
                    <meshStandardMaterial color="#e55039" />
                </mesh>

                {/* JOINT 2 (Rotates around Z) */}
                <group position={[0, J1_Height, 0]} rotation={[0, 0, 0]} ref={j2Ref}>
                    <group rotation={[Math.PI / 2, 0, 0]}>
                        <mesh castShadow>
                            <cylinderGeometry args={[0.2, 0.2, 0.4, 32]} />
                            <meshStandardMaterial color="#333" />
                        </mesh>
                    </group>

                    <mesh position={[0, UPPER_ARM_Length / 2, 0]} castShadow>
                        <boxGeometry args={[0.2, UPPER_ARM_Length, 0.2]} />
                        <meshStandardMaterial color="#e55039" />
                    </mesh>

                    {/* JOINT 3 (Rotates around Z) */}
                    <group position={[0, UPPER_ARM_Length, 0]} ref={j3Ref}>
                        <group rotation={[Math.PI / 2, 0, 0]}>
                            <mesh castShadow>
                                <cylinderGeometry args={[0.18, 0.18, 0.35, 32]} />
                                <meshStandardMaterial color="#333" />
                            </mesh>
                        </group>

                        <mesh position={[0.2, FORE_ARM_Length / 2, 0]} castShadow>
                            <boxGeometry args={[0.15, FORE_ARM_Length, 0.15]} />
                            <meshStandardMaterial color="#e55039" />
                        </mesh>

                        {/* JOINT 4 (Rotates around X) */}
                        <group position={[0.2, FORE_ARM_Length, 0]} ref={j4Ref}>
                            <mesh position={[0, 0.1, 0]} castShadow>
                                <cylinderGeometry args={[0.1, 0.12, 0.2, 32]} />
                                <meshStandardMaterial color="#333" />
                            </mesh>

                            {/* JOINT 5 (Rotates around Z) */}
                            <group position={[0, 0.2, 0]} ref={j5Ref}>
                                <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
                                    <cylinderGeometry args={[0.08, 0.08, 0.2, 32]} />
                                    <meshStandardMaterial color="#e55039" />
                                </mesh>

                                {/* JOINT 6 (Rotates around X) */}
                                <group position={[0, 0.15, 0]} ref={j6Ref}>
                                    <mesh position={[0, 0.05, 0]} castShadow>
                                        <cylinderGeometry args={[0.1, 0.1, 0.05, 32]} />
                                        <meshStandardMaterial color="#888" />
                                    </mesh>
                                    <axesHelper args={[0.3]} />
                                </group>
                            </group>
                        </group>
                    </group>
                </group>
            </group>
        </group>
    )
}
