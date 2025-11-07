import { plainToInstance } from 'class-transformer';
import { ClassConstructor } from 'class-transformer';

export function transformToDTO<T>(
  dtoClass: ClassConstructor<T>,
  data: any
): T {
  return plainToInstance(dtoClass, data, {
    excludeExtraneousValues: true, // Only include @Expose() decorated properties
    enableImplicitConversion: true,
  });
}