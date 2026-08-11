import * as SliderPrimitive from '@radix-ui/react-slider'
import { cn } from '../../lib/utils'

type SliderProps = React.ComponentPropsWithoutRef<typeof SliderPrimitive.Root>

export function Slider({ className, ...props }: SliderProps) {
  return (
    <SliderPrimitive.Root className={cn('group relative flex w-full touch-none select-none items-center py-2', className)} {...props}>
      <SliderPrimitive.Track className="relative h-1 w-full grow overflow-hidden rounded-full bg-white/15">
        <SliderPrimitive.Range className="absolute h-full bg-[#e8c98c]" />
      </SliderPrimitive.Track>
      <SliderPrimitive.Thumb className="block h-3 w-3 rounded-full border border-[#fff8e8]/70 bg-[#f5e8c8] shadow-[0_2px_7px_rgba(0,0,0,.35)] transition-transform hover:scale-125 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e9a23b]/70 disabled:pointer-events-none" />
    </SliderPrimitive.Root>
  )
}
