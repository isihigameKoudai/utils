import type { GenerationResultParams } from '../../domains/models/generationResult';

export type GenerationState = {
	result: GenerationResultParams | null;
	isLoading: boolean;
	error: string | null;
};
