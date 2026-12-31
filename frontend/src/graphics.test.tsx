// @vitest-environment jsdom
import {render,screen} from '@testing-library/react'
import {expect,it} from 'vitest'
import {Brand,ModIcon} from './graphics'
it('renders the brand and module glyphs alongside their accessible labels',()=>{const {container}=render(<button><Brand/><ModIcon slug="accounting"/>Accounting Lab</button>);expect(screen.getByRole('button',{name:'Accounting Lab'})).toBeTruthy();expect(container.querySelectorAll('svg')).toHaveLength(1)})
