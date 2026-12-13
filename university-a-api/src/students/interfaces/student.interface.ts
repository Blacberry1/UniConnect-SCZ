export interface Student {
  id: number; // id = 1
  matricula: string; //
  documento: string;
  nombres: string;//carlos
  apellidos: string;//martinez
  carrera: string;
  semestre: number;
  promedio: number;
  estado: 'ACTIVO' | 'INACTIVO' | 'GRADUADO';
}
// select *from students 
// where estado = 'Activo'

//  return this.repository.find({
// where : {
//  estado:'ACTIVO'}
//})
//si estan con Nest.js TypeORM,Prisma
//Entity Framework Core
//Java Hibernate
//Php Eloquent
//Python Django ORM, SQLAlchemy
