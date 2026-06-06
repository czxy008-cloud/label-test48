import { Controller, Get, Query, Param } from '@nestjs/common';
import { SearchService } from './search.service';

@Controller('search')
export class SearchController {
  constructor(private readonly searchService: SearchService) {}

  @Get()
  globalSearch(
    @Query('keyword') keyword?: string,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @Query('category') category?: string,
    @Query('tagIds') tagIds?: string,
  ) {
    const tagIdArray = tagIds ? tagIds.split(',').filter(Boolean) : [];
    return this.searchService.globalSearch(keyword, {
      page,
      limit,
      tagIds: tagIdArray,
      category,
    });
  }

  @Get('advanced')
  advancedSearch(
    @Query('keyword') keyword?: string,
    @Query('tagIds') tagIds?: string,
    @Query('narratorId') narratorId?: string,
    @Query('dateFrom') dateFrom?: string,
    @Query('dateTo') dateTo?: string,
    @Query('durationMin') durationMin?: number,
    @Query('durationMax') durationMax?: number,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @Query('sortBy') sortBy?: string,
    @Query('sortOrder') sortOrder?: 'ASC' | 'DESC',
  ) {
    const tagIdArray = tagIds ? tagIds.split(',').filter(Boolean) : [];
    return this.searchService.advancedSearch({
      keyword,
      tagIds: tagIdArray,
      narratorId,
      dateFrom,
      dateTo,
      durationMin,
      durationMax,
      page,
      limit,
      sortBy,
      sortOrder,
    });
  }

  @Get('stats')
  getStats() {
    return this.searchService.getStats();
  }
}
