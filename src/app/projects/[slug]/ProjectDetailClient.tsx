'use client';
import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import PageHeader from '@/components/PageHeader';
import { Project } from '@/types';
import { motion, AnimatePresence } from 'framer-motion';
import { getImageUrl } from '@/lib/utils';
import type { ProjectProductPreview } from '@/lib/projectProducts';

interface RelatedProject {
  slug: string;
  title: string;
  images?: string[];
  overview?: string;
  application?: string;
  location?: string;
}

interface ProjectDetailClientProps {
  project: Project;
  relatedProjects?: RelatedProject[];
  productsUsed?: ProjectProductPreview[];
}

const ProjectDetailClient: React.FC<ProjectDetailClientProps> = ({ project, relatedProjects = [], productsUsed = [] }) => {
  const router = useRouter();

  // Track selected main image
  const [selectedImage, setSelectedImage] = useState<string>(
    project?.images?.[0] || '/prodcut-1.jpg'
  );

  return (
    <>
      <PageHeader title="" />
      <div className="max-w-[85rem] mx-auto px-8 sm:px-6 md:px-12 lg:px-8 py-6 mb-10">
        {/* Hero Section with Title and Main Image */}
        <div className="grid lg:grid-cols-2 gap-8 mb-12">
          {/* Left: Title and Description (second on small screens) */}
          <div className="space-y-4 order-2 lg:order-1">
            {(() => {
              const title = typeof project.title === 'string' ? project.title.trim() : '';
              if (!title) {
                return <h1 className="text-3xl font-bold text-gray-900">Project Details</h1>;
              }
              const words = title.split(/\s+/);
              const lastWord = words.pop() || '';
              const mainTitle = words.join(' ');
              return (
                <h1 className="text-2xl sm:text-4xl font-bold text-gray-900">
                  {mainTitle} {lastWord}
                </h1>
              );
            })()}
            {project.overview && (
              <p className="text-gray-600 text-lg leading-relaxed">{project.overview}</p>
            )}
              <div className="space-y-12">
            {/* Project Overview Section */}
            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Project Overview</h2>
              <div className="text-gray-700 leading-relaxed">
                {project.content ? (
                  <p className="whitespace-pre-wrap">{project.content}</p>
                ) : (
                  <p>{project.overview}</p>
                )}
              </div>
            </section>

            {/* Key Features Section */}
            {(project.keyFeatures || project.features) && (
              <section>
                <h2 className="text-2xl font-bold text-gray-900 mb-4">Key Features</h2>
                <div className="space-y-3">
                  {project.keyFeatures
                    ? project.keyFeatures
                        .split('\n')
                        .filter(Boolean)
                        .map((feature: string, index: number) => (
                          <div key={index} className="flex items-start gap-3">
                            <div className="w-2 h-2 bg-[var(--color-logo)] rounded-full mt-2 flex-shrink-0"></div>
                            <p className="text-gray-700">{feature.trim()}</p>
                          </div>
                        ))
                    : project.features?.map((feature: string, index: number) => (
                        <div key={index} className="flex items-start gap-3">
                          <div className="w-2 h-2 bg-[var(--color-logo)] rounded-full mt-2 flex-shrink-0"></div>
                          <p className="text-gray-700">{feature}</p>
                        </div>
                      ))}
                </div>
              </section>
            )}

            {/* Technical Specifications Section */}
            {(project.technicalSpecs || project.specs) && (
              <section>
                <h2 className="text-2xl font-bold text-gray-900 mb-4">Technical Specifications</h2>
                <div className="space-y-3">
                  {/* Technical specs rendering logic */}
                  {project.technicalSpecs && Object.entries(project.technicalSpecs).map(([key, value]) => (
                    <div key={key} className="flex items-start gap-3">
                      <div className="w-2 h-2 bg-[var(--color-logo)] rounded-full mt-2 flex-shrink-0"></div>
                      <p className="text-gray-700">
                        <span className="font-medium capitalize">{key.replace(/([A-Z])/g, ' $1').trim()}:</span> {value}
                      </p>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>
          </div>

          {/* Right: Main Project Image + Thumbnails (first on small screens) */}
          <div className="order-1 lg:order-2">
            {/* Main Image with Slide Animation (4:3 aspect ratio) */}
            <div className="relative w-full mb-4 overflow-hidden aspect-[4/3] rounded-2xl">
              <AnimatePresence mode="wait">
                <motion.div
                  key={selectedImage}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.3 }}
                  className="absolute inset-0"
                >
                  <Image
                    src={selectedImage || '/prodcut-1.jpg'}
                    alt="Main Project Image"
                    fill
                    className="rounded-2xl object-cover"
                    sizes="(max-width: 1024px) 100vw, 50vw"
                  />
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Thumbnails */}
            {project.images && project.images.length > 1 && (
              <div className="grid grid-cols-4 sm:grid-cols-5 gap-3">
                {project.images.map((img: string, i: number) => (
                  <button
                    key={i}
                    onClick={() => setSelectedImage(img)}
                    className={`relative aspect-square rounded-lg overflow-hidden border-2 transition ${
                      selectedImage === img ? 'border-[var(--color-logo)]' : 'border-transparent'
                    }`}
                  >
                    <Image src={img} alt={`Thumbnail ${i + 1}`} fill className="object-cover" sizes="(max-width: 640px) 20vw, 10vw" />
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Client Testimonial Section */}
        {(project.clientTestimonial?.text || project.testimonial?.text) && (
          <section className="mt-16 text-center bg-gray-50 rounded-2xl p-8">
            <h2 className="text-2xl sm:text-3xl  font-bold text-gray-900 mb-6">What Our Client Says</h2>
            <blockquote className="text-md sm:text-lg text-gray-700 italic max-w-3xl mx-auto mb-6">
             &ldquo;{project.clientTestimonial?.text || project.testimonial?.text}&rdquo;
            </blockquote>
            {(project.clientTestimonial?.author || project.testimonial?.author) && (
              <p className="font-semibold text-gray-900">
                {project.clientTestimonial?.author || project.testimonial?.author}
              </p>
            )}
          </section>
        )}

        {productsUsed.length > 0 && (
          <section className="mt-12 sm:mt-16" aria-labelledby="project-products-heading">
            <p className="mb-2 text-xs font-medium uppercase tracking-[0.18em] text-slate-600">What we installed</p>
            <h2 id="project-products-heading" className="mb-6 text-2xl font-semibold tracking-tight text-slate-900 sm:mb-8 sm:text-3xl">
              Fixtures used in this project
            </h2>
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {productsUsed.map((product) => (
                <li key={product._id}>
                  <Link
                    href={`/product/${encodeURIComponent(product.slug)}`}
                    className="flex h-full min-h-20 items-center justify-between gap-4 border border-slate-200 px-5 py-4 text-base font-semibold text-slate-900 transition-colors hover:border-brand-border hover:bg-brand-tint hover:text-brand-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
                  >
                    <h3 className="text-base font-semibold">{product.displayTitle || product.name}</h3>
                    <ArrowUpRight className="size-4 shrink-0 text-brand" aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* CTA Section */}
        <div className="relative rounded-xl overflow-hidden mt-16">
          <Image
            src="https://images.unsplash.com/photo-1505691938895-1758d7feb511?w=1200&q=80"
            alt="CTA Background"
            width={1200}
            height={300}
            className="w-full h-64 object-cover"
          />
          <div className="absolute inset-0 bg-black/50 flex flex-col items-center justify-center text-center text-white px-6">
            <h2 className="text-2xl font-bold mb-2">Want a Similar Project?</h2>
            <p className="mb-4">
              Ready to transform your home or commercial space with premium lighting solutions?
            </p>
            <Button
              className="bg-[var(--color-logo)] text-white px-6 py-3 rounded-lg shadow-md transition"
              onClick={() => router.push('/contact')}
            >
              Start Your Project <ArrowRight />
            </Button>
          </div>
        </div>

        {/* Related Projects — only rendered when entries exist */}
        {relatedProjects.length > 0 && (
          <section className="mt-16">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Related Projects</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
              {relatedProjects.map((related) => (
                <Link
                  key={related.slug}
                  href={`/projects/${related.slug}`}
                  className="group bg-white rounded-2xl overflow-hidden border border-gray-100 hover:shadow-md transition-shadow"
                >
                  {/* Thumbnail */}
                  <div className="relative h-48 bg-gray-100">
                    {related.images?.[0] ? (
                      <Image
                        src={getImageUrl(related.images[0])}
                        alt={related.title}
                        fill
                        className="object-cover"
                        sizes="(max-width: 640px) 100vw, 33vw"
                      />
                    ) : (
                      <div className="w-full h-full bg-gray-200" />
                    )}
                    {related.application && (
                      <span className="absolute top-3 left-3 bg-black/60 text-white text-xs px-2 py-1 rounded-full">
                        {related.application}
                      </span>
                    )}
                  </div>
                  {/* Text */}
                  <div className="p-4">
                    <h3 className="font-semibold text-gray-900 line-clamp-2 leading-snug mb-1">
                      {related.title}
                    </h3>
                    {related.overview && (
                      <p className="text-sm text-gray-500 line-clamp-2 mb-3">
                        {related.overview}
                      </p>
                    )}
                    <span className="inline-flex items-center text-sm font-medium text-black hover:underline">
                      View Project
                      <ArrowUpRight className="w-4 h-4 ml-1 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 transition-transform duration-200" />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </>
  );
};

export default ProjectDetailClient;
