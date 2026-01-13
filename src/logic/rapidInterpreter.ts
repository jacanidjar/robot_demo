export type RobotState = {
    joints: [number, number, number, number, number, number]; // [EN] J1-J6 angles in radians / [PT] Ângulos J1-J6 em radianos
    gripperOpen: boolean;
};

export type CodeLine = {
    id: number;
    text: string;
    command?: string;
    args?: string[];
};

export type ParseResult = {
    lines: CodeLine[];
    targets: Record<string, number[]>;
};

// [EN] Simplified parser / [PT] Analisador simplificado
export function parseCode(code: string): ParseResult {
    const lines: CodeLine[] = [];
    const targets: Record<string, number[]> = {
        // [EN] Default targets if needed / [PT] Alvos padrão se necessário
    };

    code.split('\n').forEach((line, index) => {
        const trimmed = line.trim();

        // 1. [EN] Parse CONST declarations / [PT] Analisar declarações CONST
        // Format: CONST robtarget pPick := [[200,500,300],[0,0,1,0],[0,0,0],[9E9,9E9,9E9,9E9,9E9,9E9]];
        if (trimmed.startsWith('CONST') && trimmed.includes('robtarget')) {
            // [EN] Simple parsing assuming standard formatting / [PT] Análise simples assumindo formatação padrão
            const assignmentParts = trimmed.split(':=');
            if (assignmentParts.length === 2) {
                const namePart = assignmentParts[0].trim();
                const parts = namePart.split(/\s+/);
                const name = parts[parts.length - 1]; // "pPick"

                const valuePart = assignmentParts[1];

                // [EN] Extract position [[x,y,z], ...] / [PT] Extrair posição [[x,y,z], ...]
                const match = valuePart.match(/\[\[\s*(-?\d+(\.\d+)?)\s*,\s*(-?\d+(\.\d+)?)\s*,\s*(-?\d+(\.\d+)?)\s*\]/);

                if (match) {
                    const x = parseFloat(match[1]);
                    const y = parseFloat(match[3]);
                    const z = parseFloat(match[5]);

                    // [EN] MOCK INVERSE KINEMATICS / [PT] CINEMÁTICA INVERSA SIMULADA
                    // [EN] We map x,y,z to joints loosely to demonstrate "movement" based on values.
                    // [PT] Mapeamos x,y,z para juntas livremente para demonstrar "movimento" baseado em valores.
                    // [EN] Real IK would be better but this is a visual demo. / [PT] IK real seria melhor, mas isso é uma demo visual.
                    // [EN] Scaling: 500u ~ 1 radian for visual effect / [PT] Escala: 500u ~ 1 radiano para efeito visual
                    targets[name] = [
                        x / 500,
                        y / 500,
                        z / 500,
                        0,
                        1.57, // J5 90 deg down
                        0
                    ];
                }
            }
        }

        // 2. [EN] Identify executable lines vs comments/declarations / [PT] Identificar linhas executáveis vs comentários/declarações
        if (!trimmed || trimmed.startsWith('!') || trimmed.startsWith('MODULE') || trimmed.startsWith('ENDMODULE') || trimmed.startsWith('PROC') || trimmed.startsWith('ENDPROC') || trimmed.startsWith('CONST')) {
            lines.push({ id: index + 1, text: line });
        } else {
            // [EN] Parses "MoveJ pPick, ..." or "WaitTime 1;" / [PT] Analisa "MoveJ pPick, ..." ou "WaitTime 1;"
            // [EN] Remove trailing semicolon / [PT] Remove ponto e vírgula final
            const cleanTrimmed = trimmed.replace(/;$/, '');
            const parts = cleanTrimmed.split(' ');
            const command = parts[0];
            const argsRaw = parts.slice(1).join('');
            const args = argsRaw.split(',');

            lines.push({ id: index + 1, text: line, command, args });
        }
    });

    return { lines, targets };
}

// [EN] Execute a single step of automation / [PT] Executa um único passo da automação
export function executeStep(line: CodeLine, currentState: RobotState, targets: Record<string, number[]>): RobotState {
    if (!line.command) return currentState;

    const newState = { ...currentState };

    if (line.command === 'MoveJ') {
        const targetName = line.args?.[0];
        if (targetName && targets[targetName]) {
            newState.joints = targets[targetName] as [number, number, number, number, number, number];
        }
    } else if (line.command === 'SetDO') {
        // SetDO gripper, 1;
        const signal = line.args?.[0];
        const value = line.args?.[1];
        if (signal === 'gripper') {
            newState.gripperOpen = (value === '0');
        }
    } else if (line.command === 'WaitTime') {
        // [EN] WaitTime is a pause. The execution loop handles the step delay. / [PT] WaitTime é uma pausa. O loop de execução lida com o atraso do passo.
        // [EN] We just return the same state. / [PT] Apenas retornamos o mesmo estado.
        return newState;
    }

    return newState;
}
