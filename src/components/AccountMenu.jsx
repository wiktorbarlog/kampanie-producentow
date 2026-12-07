import { UserIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuSeparator, DropdownMenuSub, DropdownMenuSubContent, DropdownMenuSubTrigger, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { ROLES } from '@/config/variant'
import { useAuth } from '@/lib/auth'
import { THEMES, setTheme, useTheme } from '@/lib/theme'

/** Ikona konta: imię, rola, Użytkownicy i Wyloguj. Użytkownicy nie zajmują miejsca w głównym pasku. */
export function AccountMenu() {
  const { user, logout } = useAuth()
  const { theme } = useTheme()
  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant="outline" size="icon-lg" className="rounded-full" aria-label={`Konto: ${user.name}`} />}>
        <UserIcon strokeWidth={1.5} />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-60">
        <DropdownMenuGroup>
          <DropdownMenuLabel>
            <span className="block font-medium text-foreground">{user.name}</span>
            <span className="block text-caption font-normal">{user.email} · {ROLES[user.role].label}</span>
          </DropdownMenuLabel>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        {/* Motyw w podmenu: jedna pozycja z bieżącym wyborem, lista dopiero po najechaniu lub kliknięciu. */}
        <DropdownMenuSub>
          <DropdownMenuSubTrigger>
            Motyw
            <span className="ml-auto pl-3 text-caption text-muted-foreground">{THEMES.find((t) => t.value === theme).label}</span>
          </DropdownMenuSubTrigger>
          <DropdownMenuSubContent>
            <DropdownMenuRadioGroup value={theme} onValueChange={setTheme}>
              {THEMES.map((t) => (
                <DropdownMenuRadioItem key={t.value} value={t.value}>
                  {t.label}
                </DropdownMenuRadioItem>
              ))}
            </DropdownMenuRadioGroup>
          </DropdownMenuSubContent>
        </DropdownMenuSub>
        <DropdownMenuItem onClick={() => { window.location.hash = 'uzytkownicy' }}>Użytkownicy</DropdownMenuItem>
        <DropdownMenuItem onClick={logout}>Wyloguj</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
