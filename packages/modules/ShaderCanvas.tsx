import { Canvas, type RenderCallback, useFrame } from '@react-three/fiber';
import type React from 'react';
import { useRef } from 'react';
import type * as THREE from 'three';

type Props = {
	uniforms: THREE.ShaderMaterialParameters['uniforms'];
	vertexShader: THREE.ShaderMaterialParameters['vertexShader'];
	fragmentShader: THREE.ShaderMaterialParameters['fragmentShader'];
	requestFrame?: RenderCallback;
};

const Scene: React.FC<Props> = ({
	uniforms,
	vertexShader,
	fragmentShader,
	requestFrame = () => {},
}) => {
	const materialRef = useRef<THREE.ShaderMaterial>(null);

	useFrame((state, delta, frame) => {
		const material = materialRef.current;
		if (!material) return;

		// three.js の uniform.value はフレーム毎の更新が意図された API のため、意図的なミューテーション
		material.uniforms.time.value = state.clock.getElapsedTime();
		material.uniforms.resolution.value.set(
			window.innerWidth,
			window.innerHeight,
		);
		requestFrame(state, delta, frame);
	});

	return (
		<mesh>
			<perspectiveCamera
				// eslint-disable-next-line react/no-unknown-property
				args={[0, window.innerWidth / window.innerHeight, 0.1, 0]}
			/>
			{/* eslint-disable-next-line react/no-unknown-property */}
			<planeGeometry args={[2, 2]} />
			<shaderMaterial
				ref={materialRef}
				// eslint-disable-next-line react/no-unknown-property
				uniforms={uniforms}
				// eslint-disable-next-line react/no-unknown-property
				vertexShader={vertexShader}
				// eslint-disable-next-line react/no-unknown-property
				fragmentShader={fragmentShader}
			/>
		</mesh>
	);
};

const ShaderCanvas: React.FC<Props> = (props) => {
	return (
		<Canvas
			shadows
			dpr={[1, 1]}
			style={{
				width: '100%',
				height: '100%',
			}}
		>
			<Scene {...props} />
		</Canvas>
	);
};

export default ShaderCanvas;
