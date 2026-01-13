import { useState, useEffect, useMemo } from 'react'
import RobotScene from './components/RobotScene'
import { parseCode, executeStep, CodeLine, RobotState } from './logic/rapidInterpreter'
import { Play, RotateCcw, Pause } from 'lucide-react'

const INITIAL_CODE = `MODULE MainModule
  CONST robtarget pHome := [[0,0,0],[1,0,0,0],[0,0,0],[9E9,9E9,9E9,9E9,9E9,9E9]];
  CONST robtarget pPick := [[200,500,300],[0,0,1,0],[0,0,0],[9E9,9E9,9E9,9E9,9E9,9E9]];
  CONST robtarget pPlace := [[-200,500,300],[0,0,1,0],[0,0,0],[9E9,9E9,9E9,9E9,9E9,9E9]];
  
  PROC main()
    MoveJ pHome, v1000, z50, tool0;
    MoveJ pPick, v500, fine, tool0;
    SetDO gripper, 1; ! Close Gripper
    MoveJ pHome, v1000, z50, tool0;
    MoveJ pPlace, v500, fine, tool0;
    SetDO gripper, 0; ! Open Gripper
    MoveJ pHome, v1000, z50, tool0;
  ENDPROC
ENDMODULE`

function App() {
    const [code, setCode] = useState(INITIAL_CODE)
    const [isPlaying, setIsPlaying] = useState(false)
    const [currentLineIndex, setCurrentLineIndex] = useState(0)
    const [robotState, setRobotState] = useState<RobotState>({
        joints: [0, 0, 0, 0, 0, 0],
        gripperOpen: true
    })

    // [EN] Parse code into lines and extract targets
    // [PT] Analisa o código em linhas e extrai os alvos (targets)
    const { lines, targets } = useMemo(() => parseCode(code), [code])

    // [EN] Execution Loop
    // [PT] Loop de Execução
    useEffect(() => {
        let intervalId: NodeJS.Timeout

        if (isPlaying) {
            intervalId = setInterval(() => {
                setCurrentLineIndex(prev => {
                    const next = prev + 1;
                    if (next >= lines.length) {
                        setIsPlaying(false)
                        return 0; // [EN] Restart or Stop / [PT] Reiniciar ou Parar
                    }

                    // [EN] Execute logic for the *next* line
                    // [PT] Executa a lógica para a *próxima* linha
                    const lineToExecute = lines[next];
                    if (lineToExecute) {
                        setRobotState(current => executeStep(lineToExecute, current, targets))
                    }

                    return next
                })
            }, 2500) // 2.5s per step for demo clarity
        }

        return () => clearInterval(intervalId)
    }, [isPlaying, lines, targets])

    const handleReset = () => {
        setIsPlaying(false)
        setCurrentLineIndex(0)
        setRobotState({ joints: [0, 0, 0, 0, 0, 0], gripperOpen: true })
    }

    const togglePlay = () => setIsPlaying(!isPlaying)

    return (
        <div className="h-screen w-screen flex flex-row overflow-hidden bg-[#1e1e1e]">
            {/* 
              [EN] Sidebar / Code Panel 
              [PT] Barra Lateral / Painel de Código
            */}
            <div className="w-1/3 min-w-[400px] border-r border-[#333] flex flex-col bg-[#1e1e1e]">
                {/* Header */}
                <div className="p-3 bg-[#252526] text-gray-300 font-sans text-xs flex justify-between items-center border-b border-[#333]">
                    <span className="font-bold">MainModule.mod</span>
                    <span className="text-gray-500">RAPID</span>
                </div>

                {/* Code Editor Area */}
                <div className="flex-1 overflow-auto font-mono text-sm">
                    {lines.map((line, idx) => (
                        <div
                            key={idx}
                            className={`flex px-2 py-0.5 ${idx === currentLineIndex ? 'bg-[#37373d] text-white' : 'text-gray-400'}`}
                        >
                            <span className="w-8 text-right mr-4 text-gray-600 select-none">{idx + 1}</span>
                            <span className="whitespace-pre">{line.text}</span>
                        </div>
                    ))}
                </div>

                {/* Controls */}
                <div className="p-4 bg-[#252526] border-t border-[#333] flex gap-3 items-center">
                    <button
                        onClick={togglePlay}
                        className={`flex items-center gap-2 px-4 py-2 rounded font-medium text-sm transition-colors ${isPlaying ? 'bg-amber-600 hover:bg-amber-500' : 'bg-green-600 hover:bg-green-500'} text-white`}
                    >
                        {isPlaying ? <><Pause size={16} /> Pause</> : <><Play size={16} /> Run Program</>}
                    </button>

                    <button
                        onClick={handleReset}
                        className="flex items-center gap-2 px-4 py-2 bg-[#3e3e42] hover:bg-[#4e4e52] text-white rounded font-medium text-sm transition-colors"
                    >
                        <RotateCcw size={16} /> Reset
                    </button>

                    <div className="ml-auto text-xs text-gray-500">
                        Line: {currentLineIndex + 1} / {lines.length}
                    </div>
                </div>
            </div>

            {/* 
              [EN] 3D Viewport 
              [PT] Visualização 3D
            */}
            <div className="flex-1 relative bg-[#0e0e0e]">
                <RobotScene joints={robotState.joints} />

                {/* Overlay Info */}
                <div className="absolute top-4 right-4 bg-black/70 backdrop-blur-sm text-gray-200 text-xs p-3 rounded border border-gray-800 pointer-events-none">
                    <h3 className="font-bold mb-2 text-white">Robot Status</h3>
                    <div className="grid grid-cols-2 gap-x-4 gap-y-1">
                        <span>Joint 1:</span> <span className="font-mono text-amber-400">{(robotState.joints[0] * 57.29).toFixed(1)}°</span>
                        <span>Joint 2:</span> <span className="font-mono text-amber-400">{(robotState.joints[1] * 57.29).toFixed(1)}°</span>
                        <span>Joint 3:</span> <span className="font-mono text-amber-400">{(robotState.joints[2] * 57.29).toFixed(1)}°</span>
                        <span>Gripper:</span> <span className={`font-bold ${robotState.gripperOpen ? 'text-green-400' : 'text-red-400'}`}>{robotState.gripperOpen ? 'OPEN' : 'CLOSED'}</span>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default App
