import {
  Controller,
  Get,
  Post,
  Patch,
  Body,
  Param,
  ParseIntPipe,
} from '@nestjs/common';

import { InternshipsService } from './internships.service';
import { CreateInternshipDto } from './dto/create-internship.dto';
import { UpdateStatusDto } from './dto/update-status.dto';

@Controller('internships')
export class InternshipsController {
  constructor(
    private readonly internshipsService: InternshipsService,
  ) {}

  @Post()
  create(@Body() dto: CreateInternshipDto) {
    return this.internshipsService.create(dto);
  }

  @Get()
  findAll() {
    return this.internshipsService.findAll();
  }

  @Get('student/:matricula')
  findByStudent(
    @Param('matricula') matricula: string,
  ) {
    return this.internshipsService.findByStudent(
      matricula,
    );
  }

  @Get(':id')
  findById(
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.internshipsService.findById(id);
  }

  @Patch(':id/status')
  updateStatus(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateStatusDto,
  ) {
    return this.internshipsService.updateStatus(
      id,
      dto,
    );
  }
}