import { useCallback, useEffect, useRef, useState } from 'react';

import {
	type DetectedObject,
	VisualDetection,
} from '@utils/modules/tensorflow';

import VisualDetectionView from '@/shared/components/VisualDetectionView';

export default function DetectorPage() {
	const detectorRef = useRef(
		new VisualDetection({
			navigator: window.navigator,
			document,
			window,
		}),
	);
	const $videoContainer = useRef<HTMLDivElement>(null);
	const [objects, setObjects] = useState<DetectedObject[]>([]);
	const [isShow, setIsShow] = useState<boolean>(false);

	const handleDetect = useCallback(() => {
		const detector = detectorRef.current;
		if (detector.$video && detector._$video) {
			$videoContainer.current?.appendChild(detector.$video);
		}
		detector.start((objects) => {
			setObjects(objects);
		});
	}, []);

	useEffect(() => {
		const detector = detectorRef.current;
		const init = async () => {
			await detector.load({
				width: window.innerWidth,
				height: window.innerHeight,
			});
			setIsShow(true);
		};
		void init();

		return () => {
			detector.stop();
		};
	}, []);

	return (
		<div>
			{isShow && (
				<button type="button" onClick={handleDetect}>
					start detect
				</button>
			)}
			<VisualDetectionView
				ref={$videoContainer}
				objects={objects.filter((obj) => obj.class === 'person')}
				opacity={0.3}
			/>
		</div>
	);
}
