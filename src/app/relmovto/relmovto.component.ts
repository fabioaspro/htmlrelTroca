import { CommonModule } from '@angular/common';
import { HttpClientModule } from '@angular/common/http';
import { ChangeDetectorRef, Component, inject, OnInit, ViewChild, } from '@angular/core';
import { RouterOutlet, Router } from '@angular/router';
import { delay, Subscription } from 'rxjs';
import { ReactiveFormsModule, FormsModule, FormBuilder, FormGroup, UntypedFormBuilder, UntypedFormGroup, Validators, UntypedFormControl} from '@angular/forms';
import { PoModule, PoTableColumn, PoTableModule, PoButtonModule, PoMenuItem, PoMenuModule, PoModalModule, PoPageModule, PoToolbarModule, PoTableAction, PoModalAction, PoDialogService, PoNotificationService, PoFieldModule, PoDividerModule, PoTableLiterals, PoTableComponent, PoModalComponent,} from '@po-ui/ng-components';
import { ServerTotvsService } from '../services/server-totvs.service';
import { ExcelService } from '../services/excel-service.service';
import { environment } from '../environments/environment'


@Component({
  selector: 'app-relmovto',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    FormsModule,
    ReactiveFormsModule,
    PoModalModule,
    PoTableModule,
    PoModule,
    PoFieldModule,
    PoDividerModule,
    PoButtonModule,
    PoToolbarModule,
    PoMenuModule,
    PoPageModule,
    HttpClientModule,
  ],
  templateUrl: './relmovto.component.html',
  styleUrl: './relmovto.component.css'
})
export class RelmovtoComponent {

  @ViewChild('formSelecao', { static: true }) formSelecao!: UntypedFormControl;
  @ViewChild('telaSelecao', { static: true }) telaSelecao:  | PoModalComponent  | undefined;
  @ViewChild('ChamaEntradas') telaRenovEntradas!: PoModalComponent;

  private srvTotvs = inject(ServerTotvsService)
  private srvExcel = inject(ExcelService)
  private srvNotification = inject(PoNotificationService)
  private router = inject(Router)
  private formConsulta = inject(FormBuilder)

  //Formulario
  public form = this.formConsulta.group({
    DtAgendamento: [new Date(), Validators.required],
    HrAgendamento: ['', Validators.required]
  })

  readonly acaoSelecionar: PoModalAction = {
    label: 'Salvar',
    action: () => {
      this.telaSelecao?.close();
    },
  }

  readonly acaoCancelarSelecao: PoModalAction = {
    label: 'Cancelar',
    action: () => {
      this.telaSelecao?.close();
    },
  }

  dtIni: string = <any>new Date();
  dtFim: string = <any>new Date();
  tecIni:string='0'
  tecFim:string='999999'
  tecDestIni:string='0'
  tecDestFim:string='999999'
  itCodigoIni:string=''
  itCodigoFim:string='ZZZZZZZZZZZZZZZZ'
  estabIni:string=''
  estabFim:string='ZZZ'
  objSolic!: any[]

  //---Variáveis de Grupo
  codGrupo: string = ''

  alturaGrid:number=window.innerHeight - 250
  
  //---Grid
  colunas!: PoTableColumn[]
  lista!: any[]
  listaDados!:any[]
  loadTela:boolean=false

  versao!:string

  ngOnInit(): void {

    this.versao = environment.versao

    this.loadTela = true
  
    //Colunas grids
    this.colunas = this.srvTotvs.obterColunasRelatorio();

    this.srvTotvs.EmitirParametros({ tituloTela: this.versao +  ' - EMPRÉSTIMOS - RELATÓRIO MOVIMENTAÇÕES'})

    this.loadTela = false
  }

  Detalhe(obj:any){

    this.srvTotvs.SetarUsuario(obj["cod-estabel"], obj["cod-emit-ori"], obj["nr-process"])
    this.router.navigate(['dashboard'])

  }
  
  fecharonAgendarRPW(){

    this.telaRenovEntradas.close()

  }

  onAgendarRPW(){

    this.form.controls.HrAgendamento.setValue("22:00:00")
    this.telaRenovEntradas.open()

  }

  SelecionarRPW(){

    this.telaRenovEntradas.close()
    this.loadTela=true
    let paramsTela: any = { paramsTela:  this.formSelecao.value,
                            DtAgendamento: this.form.controls['DtAgendamento'].value,
                            HrAgendamento: this.form.controls['HrAgendamento'].value
                          }

    this.srvTotvs.GerarDadosRelatorioRPW(paramsTela).subscribe({
      next:(response:any)=>{
        this.loadTela=false
        this.srvNotification.success('Agendamento realizado com sucesso ! Processo RPW: ' + response.rpw)
      },
      complete: ()=> {this.loadTela=false}
    })
  }

  Selecionar(){
    this.loadTela=true
    let paramsTela: any = { paramsTela: this.formSelecao.value }

    this.srvTotvs.ObterDadosRelatorio(paramsTela).subscribe({
      next:(response:any)=>{
        if (response === null){
          this.lista=[]
          this.srvNotification.warning("Não existe dados para o range de seleção !")
          return
        }
        this.lista = response.items;
        this.loadTela=false
    },
      complete: ()=> {this.loadTela=false}
    })

  }


  GerarExcel(){

    this.srvExcel.exportarParaExcel('LISTA DE EMPRÉSTIMOS',
                                    'Relatório Detalhado de Empréstimos',
                                    this.colunas,
                                    this.lista,
                                    'Emprestimos',
                                    'Dados')

  }

}
