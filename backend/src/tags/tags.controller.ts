import { Controller, Get, Post, Body, Patch, Param, Delete, Query, UseGuards } from '@nestjs/common';
import { TagsService } from './tags.service';
import {
  CreateTagCategoryDto,
  UpdateTagCategoryDto,
  CreateTagDto,
  UpdateTagDto,
  QueryTagDto,
} from './dto/tag.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';

@Controller('tags')
export class TagsController {
  constructor(private readonly tagsService: TagsService) {}

  @Get('categories')
  findAllCategories() {
    return this.tagsService.findAllCategories();
  }

  @Get('categories/with-tags')
  findAllCategoriesWithTags() {
    return this.tagsService.findAllCategoriesWithTags();
  }

  @Post('categories')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  createCategory(@Body() createDto: CreateTagCategoryDto) {
    return this.tagsService.createCategory(createDto);
  }

  @Patch('categories/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  updateCategory(@Param('id') id: string, @Body() updateDto: UpdateTagCategoryDto) {
    return this.tagsService.updateCategory(id, updateDto);
  }

  @Delete('categories/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  deleteCategory(@Param('id') id: string) {
    return this.tagsService.deleteCategory(id);
  }

  @Get()
  findAllTags(@Query() query: QueryTagDto) {
    return this.tagsService.findAllTags(query);
  }

  @Get('by-category/:code')
  getTagsByCategoryCode(@Param('code') code: string) {
    return this.tagsService.getTagsByCategoryCode(code);
  }

  @Get(':id')
  findOneTag(@Param('id') id: string) {
    return this.tagsService.findOneTag(id);
  }

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'expert')
  createTag(@Body() createDto: CreateTagDto) {
    return this.tagsService.createTag(createDto);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'expert')
  updateTag(@Param('id') id: string, @Body() updateDto: UpdateTagDto) {
    return this.tagsService.updateTag(id, updateDto);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  deleteTag(@Param('id') id: string) {
    return this.tagsService.deleteTag(id);
  }
}
