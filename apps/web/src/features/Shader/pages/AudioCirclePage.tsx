import type React from 'react';
import { useCallback, useRef } from 'react';
import * as THREE from 'three';

import vertex from '@utils/modules/glsl/vertex.vert?raw';
import ShaderCanvas from '@utils/modules/ShaderCanvas';
import { Visualizer } from '@utils/modules/Visualizer';

import AudioCircle from '../shaders/audioCircle.frag?raw';

const AudioCirclePage: React.FC = () => {
	const ringVisualizer = new Visualizer({
		navigator: window.navigator,
		window,
	});

	const uniforms = {
		time: {
			value: 0,
		},
		resolution: {
			value: new THREE.Vector2(window.innerWidth, window.innerHeight),
		},
		num: {
			value: 0.0,
		},
	};
	const uniformsRef = useRef<THREE.ShaderMaterialParameters['uniforms'] | null>(
		null,
	);

	const handleStart = useCallback(async () => {
		await ringVisualizer.getAudioStream({ audio: true });
		ringVisualizer.start(({ spectrumArray }) => {
			const AUDIO_DRUMS = 512;
			const masteredNum = spectrumArray[AUDIO_DRUMS] / 512;
			// 512 ボーカル、ドラムなど。マテリアル実体の uniforms を更新する
			const u = uniformsRef.current;
			if (u) u.num.value = masteredNum;
		}, {});
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [ringVisualizer.getAudioStream, ringVisualizer.start]);

	const handleStop = useCallback(() => {
		ringVisualizer.stop();
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [ringVisualizer.stop]);

	return (
		<div>
			<button type="button" onClick={handleStart}>
				start
			</button>
			<button type="button" onClick={handleStop}>
				stop
			</button>
			<div
				style={{
					width: '100%',
					height: '100svh',
				}}
			>
				<ShaderCanvas
					uniforms={uniforms}
					uniformsRef={uniformsRef}
					vertexShader={vertex}
					fragmentShader={AudioCircle}
				/>
			</div>
		</div>
	);
};

export default AudioCirclePage;
