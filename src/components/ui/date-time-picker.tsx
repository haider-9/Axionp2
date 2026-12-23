"use client"

import * as React from "react"
import { format } from "date-fns"
import { Calendar as CalendarIcon, Clock } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"

interface DateTimePickerProps {
  date?: Date
  onDateChange?: (date: Date | undefined) => void
  placeholder?: string
  className?: string
  disabled?: boolean
}

export function DateTimePicker({
  date,
  onDateChange,
  placeholder = "Pick a date and time",
  className,
  disabled = false,
}: DateTimePickerProps) {
  const [selectedDate, setSelectedDate] = React.useState<Date | undefined>(date)
  const [hours, setHours] = React.useState<string>(date ? format(date, "HH") : "00")
  const [minutes, setMinutes] = React.useState<string>(date ? format(date, "mm") : "00")
  const [isOpen, setIsOpen] = React.useState(false)

  React.useEffect(() => {
    setSelectedDate(date)
    if (date) {
      setHours(format(date, "HH"))
      setMinutes(format(date, "mm"))
    }
  }, [date])

  const buildDate = (base: Date | undefined, h: string, m: string): Date | undefined => {
    if (!base) return undefined
    const d = new Date(base)
    d.setHours(parseInt(h) || 0, parseInt(m) || 0, 0, 0)
    return d
  }

  const handleDateSelect = (newDate: Date | undefined) => {
    setSelectedDate(newDate)
    const updated = buildDate(newDate, hours, minutes)
    onDateChange?.(updated)
  }

  const handleHoursChange = (val: string) => {
    const clamped = Math.min(23, Math.max(0, parseInt(val) || 0)).toString().padStart(2, '0')
    setHours(clamped)
    const updated = buildDate(selectedDate, clamped, minutes)
    if (updated) onDateChange?.(updated)
  }

  const handleMinutesChange = (val: string) => {
    const clamped = Math.min(59, Math.max(0, parseInt(val) || 0)).toString().padStart(2, '0')
    setMinutes(clamped)
    const updated = buildDate(selectedDate, hours, clamped)
    if (updated) onDateChange?.(updated)
  }

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          className={cn("w-full justify-start text-left font-normal", !selectedDate && "text-muted-foreground", className)}
          disabled={disabled}
        >
          <CalendarIcon className="mr-2 h-4 w-4 flex-shrink-0" />
          {selectedDate
            ? format(selectedDate, `dd MMM yyyy 'at' HH:mm`)
            : <span>{placeholder}</span>}
        </Button>
      </PopoverTrigger>
      <PopoverContent
        className="w-auto p-0 z-[9999] overflow-y-auto max-h-[80vh]"
        align="start"
        side="bottom"
        sideOffset={4}
        avoidCollisions={false}
      >
        <div className="p-3">
          <Calendar
            mode="single"
            selected={selectedDate}
            onSelect={handleDateSelect}
            initialFocus
            disabled={(d) => d < new Date(new Date().setHours(0, 0, 0, 0))}
          />

          {/* Time picker — always visible */}
          <div className="border-t pt-3 mt-1">
            <p className="text-xs text-gray-500 mb-2 flex items-center gap-1">
              <Clock className="w-3 h-3" /> Set time
            </p>
            <div className="flex items-center justify-center gap-1">
              {/* Hours scroll */}
              <div className="flex flex-col items-center">
                <button
                  type="button"
                  onClick={() => handleHoursChange(String((parseInt(hours) + 1) % 24))}
                  className="w-8 h-6 flex items-center justify-center hover:bg-gray-100 rounded text-gray-400 text-lg leading-none"
                >▲</button>
                <div className="w-12 h-9 border rounded-lg flex items-center justify-center font-mono font-bold text-lg bg-gray-50">
                  {hours}
                </div>
                <button
                  type="button"
                  onClick={() => handleHoursChange(String((parseInt(hours) - 1 + 24) % 24))}
                  className="w-8 h-6 flex items-center justify-center hover:bg-gray-100 rounded text-gray-400 text-lg leading-none"
                >▼</button>
                <p className="text-xs text-gray-400 mt-0.5">HH</p>
              </div>

              <span className="text-2xl font-bold text-gray-400 pb-5">:</span>

              {/* Minutes scroll */}
              <div className="flex flex-col items-center">
                <button
                  type="button"
                  onClick={() => handleMinutesChange(String((parseInt(minutes) + 5) % 60))}
                  className="w-8 h-6 flex items-center justify-center hover:bg-gray-100 rounded text-gray-400 text-lg leading-none"
                >▲</button>
                <div className="w-12 h-9 border rounded-lg flex items-center justify-center font-mono font-bold text-lg bg-gray-50">
                  {minutes}
                </div>
                <button
                  type="button"
                  onClick={() => handleMinutesChange(String((parseInt(minutes) - 5 + 60) % 60))}
                  className="w-8 h-6 flex items-center justify-center hover:bg-gray-100 rounded text-gray-400 text-lg leading-none"
                >▼</button>
                <p className="text-xs text-gray-400 mt-0.5">MM</p>
              </div>
            </div>

            {selectedDate && (
              <p className="text-xs text-gray-500 mt-2 text-center font-medium">
                {format(buildDate(selectedDate, hours, minutes) || selectedDate, "dd MMM yyyy 'at' HH:mm")}
              </p>
            )}
          </div>

          <Button onClick={() => setIsOpen(false)} className="w-full mt-3 bg-[var(--color-logo)] hover:bg-[var(--color-logo)]/90" size="sm">
            Confirm
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  )
}
