import type { EmbeddingResultParams } from '../../domains/models/embeddingResult';

export type EmbeddingState = {
	result: EmbeddingResultParams | null;
	isLoading: boolean;
	error: string | null;
};
