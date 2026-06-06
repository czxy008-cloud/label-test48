import { Controller, Get, Post, Body, Patch, Param, Delete, Query, UseGuards, Request } from '@nestjs/common';
import { NarratorsService } from './narrators.service';
import { CreateNarratorDto, UpdateNarratorDto, QueryNarratorDto } from './dto/narrator.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';

@Controller('narrators')
export class NarratorsController {
  constructor(private readonly narratorsService: NarratorsService) {}

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'expert')
  create(@Body() createNarratorDto: CreateNarratorDto, @Request() req) {
    return this.narratorsService.create(createNarratorDto, req.user.id);
  }

  @Get()
  findAll(@Query() query: QueryNarratorDto) {
    return this.narratorsService.findAll(query);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.narratorsService.findOne(id);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'expert')
  update(@Param('id') id: string, @Body() updateNarratorDto: UpdateNarratorDto) {
    return this.narratorsService.update(id, updateNarratorDto);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  remove(@Param('id') id: string) {
    return this.narratorsService.remove(id);
  }
}
