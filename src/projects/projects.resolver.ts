import { Args, GqlExecutionContext, Mutation, Query, Resolver } from '@nestjs/graphql';
import { ExecutionContext, Injectable, UseGuards } from '@nestjs/common';
import { ProjectsService } from './projects.service';
import { ProjectType, CreateProjectInput, UpdateProjectInput } from './project.dto';
import { GqlAuthGuard } from '../auth/gql-auth.guard';
import { verifiedRepositories, visibleRepositories } from './public-repositories';

@Injectable()
class ProjectListGuard extends GqlAuthGuard {
  canActivate(context: ExecutionContext) {
    const { includeHidden } = GqlExecutionContext.create(context).getArgs();
    return includeHidden ? super.canActivate(context) : true;
  }
}

const toGql = (p: any, locale: string, urls: Set<string> | null, admin = false): ProjectType => {
  if (!p) return null;
  const obj = p.toObject ? p.toObject() : p;
  const i18nNode = obj.i18n?.[locale === 'en' ? 'en' : 'es'] || obj.i18n?.es || obj.i18n?.en || {};
  return {
    id: obj._id.toString(),
    slug: obj.slug,
    order: obj.order,
    featured: obj.featured,
    color: obj.color,
    i18n: {
      name: i18nNode.name || '',
      tagline: i18nNode.tagline || '',
      description: i18nNode.description || '',
      longDescription: i18nNode.longDescription || '',
    },
    repos: visibleRepositories(obj.repos || [], urls, admin),
    links: obj.links || {},
    isMobile: obj.isMobile,
    tech: obj.tech || [],
    screenshots: (obj.screenshots || []).map((s: any) => ({
      url: s.url,
      caption: s.caption?.[locale]?.name || s.caption?.es?.name || '',
    })),
    thumbnail: obj.thumbnail,
    year: obj.year,
    visible: obj.visible,
  };
};

@Resolver(() => ProjectType)
export class ProjectsResolver {
  constructor(private svc: ProjectsService) {}

  @Query(() => [ProjectType])
  @UseGuards(ProjectListGuard)
  async projects(
    @Args('locale', { defaultValue: 'es' }) locale: string,
    @Args('includeHidden', { defaultValue: false }) includeHidden: boolean,
  ) {
    const [docs, urls] = await Promise.all([this.svc.findAll(includeHidden), verifiedRepositories()]);
    return docs.map(doc => toGql(doc, locale, urls, includeHidden));
  }

  @Query(() => ProjectType, { nullable: true })
  async project(
    @Args('idOrSlug') idOrSlug: string,
    @Args('locale', { defaultValue: 'es' }) locale: string,
  ) {
    const [doc, urls] = await Promise.all([this.svc.findOne(idOrSlug), verifiedRepositories()]);
    return toGql(doc, locale, urls);
  }

  @Mutation(() => ProjectType)
  @UseGuards(GqlAuthGuard)
  async createProject(@Args('input') input: CreateProjectInput) {
    const doc = await this.svc.create(input);
    return toGql(doc, 'es', await verifiedRepositories(), true);
  }

  @Mutation(() => ProjectType)
  @UseGuards(GqlAuthGuard)
  async updateProject(@Args('input') input: UpdateProjectInput) {
    const { id, ...rest } = input;
    const doc = await this.svc.update(id, rest);
    return toGql(doc, 'es', await verifiedRepositories(), true);
  }

  @Mutation(() => Boolean)
  @UseGuards(GqlAuthGuard)
  async deleteProject(@Args('id') id: string) {
    return this.svc.remove(id);
  }
}
